# Likes, comments, and comment likes: review and plan

Status: implemented on `features/like-and-comment`.

## Goal

Signed-in users like tweets, read and write comments under a tweet, and like
comments. All of it works on Home and Profile.

## Your decisions

| Topic | Decision |
| --- | --- |
| Like state and comment count | The list hooks own them, not the tweet card. |
| Backend problems | Fix them first, as step 1. |

The rest of the UI follows slides 25–32 of your day 1 course notes, unless this
plan says otherwise.

## Backend review

Reviewed: the uncommitted work on
`feature/implement-like-comment-mention-and-comment-like`. The API project
builds with 0 errors. I read the code but didn't run the endpoints.

**Verdict:** the API covers everything the frontend needs. Fix problems 1–3
before you share the app.

### What works well

- The user comes from the token on all the new routes.
- Like and unlike are safe to repeat, and return the server's count.
- The feed adds counts with 3 queries in total, not 3 per tweet.
- Unique indexes prevent duplicate likes, and foreign keys cascade.
- Deleting a comment checks the owner and returns `403`, not `401`. A `401`
  would sign the user out of the frontend.

### Problems to fix

| # | Severity | Problem | Where |
| --- | --- | --- | --- |
| 1 | High | `POST /api/likes` trusts the `userId` in the body, so you can like as anyone. Likes are now saved, so this has a lasting effect. | `LikesController.CreateLike` |
| 2 | High | `DELETE /api/likes/{id}` removes anyone's like. | `LikesController.DeleteLike` |
| 3 | High | `PUT` and `DELETE /api/tweets/{id}` don't check the owner. A delete now also removes every comment on the tweet. | `TweetsController`, `TweetService` |
| 4 | Medium | Two simultaneous likes can both pass the "already liked?" check. The unique index rejects the second one, and the API returns `500`. Two simultaneous unlikes can fail in a similar way. | `LikeRepository`, `CommentRepository` |
| 5 | Low | `GET` and `PUT /api/tweets/{id}` always return `likeCount: 0`, `commentCount: 0`, and `likedByMe: false`. The frontend doesn't call them yet. | `TweetService` |
| 6 | Low | Unused code: the old `GetTweets(userId)` and `GetFeed(page, pageSize)` overloads, `using System.Windows.Input`, and an unused `using` in `CommentDto.cs`. | `TweetService`, `ITweetService`, `CommentDto` |

### Endpoints that the frontend uses

| Endpoint | Returns |
| --- | --- |
| `GET /api/tweets/feed`, `GET /api/tweets?userId={id}` | Tweets, now with `likeCount`, `commentCount`, and `likedByMe` |
| `POST` and `DELETE /api/tweets/{id}/like` | `200 { targetId, likeCount, likedByMe }`, or `404` |
| `GET /api/tweets/{id}/comments` | `200` with all comments, oldest first, or `404` |
| `POST /api/tweets/{id}/comments` with `{ content }` | `201` with the new comment, `400`, or `404` |
| `DELETE /api/comments/{id}` | `204`, `403`, or `404` |
| `POST` and `DELETE /api/comments/{id}/like` | `200 { targetId, likeCount, likedByMe }`, or `404` |

A comment has at most 200 characters. The comment author and the tweet author
can both delete it.

## Frontend design

```
useFeed / useUserTweets   own each tweet's liked, likeCount, commentCount
  └─ Tweet
       ├─ LikeButton ─ useLike ─ services/likes.js
       └─ Comments ─── useComments ─ services/comments.js
            └─ LikeButton (one per comment)
```

**Why the list hooks own the values:** the Home search box unmounts the cards
that don't match. If the card owned the like, clearing the search would show the
old value again. Instead, the card reports each change with
`onUpdate(id, change)`, and the hook updates its list.

**What the user sees:**

```
Ana Rahman @ana · Dec 29, 2026, 7:12 PM
Hello from Tweetly!
♥ 12     💬 2                              🗑️
├─ Ben Das @ben · Dec 29, 2026, 7:15 PM
│  Welcome!
│  ♡ 0     🗑️
└─ [ Write a reply                ] [Reply]
```

## Implementation steps

### Step 1: Fix the backend

In the `TwitterClone` repo, on the current branch:

1. Remove `POST /api/likes` and `DELETE /api/likes/{id}`, with their service
   methods and `CreateLikeDto`. The frontend doesn't call them.
2. Pass the signed-in user's id to `UpdateTweet` and `DeleteTweet`. Return `403`
   when the tweet belongs to someone else, using a result enum like
   `DeleteCommentResult`. `UserService.DeleteUser` also calls `DeleteTweet`, so
   update that call to pass the owner's id.
3. In both repositories, treat a unique-index violation on a like as "already
   liked", and detach the failed row. Rethrow every other database error. Delete
   likes with `ExecuteDelete`, which doesn't fail if the row is already gone.
4. Fill in the counts for `GET` and `PUT /api/tweets/{id}`.
5. Remove the unused code from problem 6.

Starting the API applies the `AddLikesAndComments` migration to the database in
`DefaultConnection`.

### Step 2: Add the services

- **`services/tweets.js`:** add `likeCount`, `commentCount`, and `liked` to
  `toTweet`.
- **`services/likes.js` (new):** like and unlike, for tweets and comments.
- **`services/comments.js` (new):** get, add, and delete comments, a `toComment`
  mapper, and `MAX_COMMENT_LENGTH = 200`. Treat a `404` on delete as already
  deleted, as `deleteTweet` does.
- **Error messages:** the API's `403` and `404` responses have no useful text, so
  users would see "Request failed (404)." Replace it with a clear message, such
  as "This tweet no longer exists."

### Step 3: Let the list hooks accept changes

In `useFeed.js` and `useUserTweets.js`, add `updateTweet(id, change)`. `change`
is either new fields or a function of the current tweet, so two quick updates
don't overwrite each other.

Wrap it in `useCallback` with no dependencies. `useComments` uses it inside an
effect, and an unstable function would reload the comments on every render.

### Step 4: Add the like button

Create `hooks/useLike.js`, `components/tweet/LikeButton.jsx`, and its CSS module.
Tweets and comments share them.

1. On click, change the heart and count immediately.
2. When the API responds, use the server's values.
3. If the request fails, restore the old values and show the error.

Ignore clicks while a request is running. The hook keeps only the error and the
busy flag; the liked state and count come from the parent. For screen readers,
keep the label "Like" and let `aria-pressed` report the state.

### Step 5: Add the comment thread

Create `hooks/useComments.js`, `components/tweet/Comments.jsx`, and its CSS
module.

- **Load:** fetch comments when the thread opens. Show loading, empty, and error
  states, with **Try again**.
- **Count:** after loading, set the tweet's comment count to the number of
  comments. This corrects an outdated count.
- **Add:** append the new comment. Keep the text if the request fails. Disable
  the form until the comments load, so the first load can't overwrite a new
  comment.
- **Delete:** show 🗑️ to the comment author and the tweet author. Ask for
  confirmation, and disable the button while the request runs.
- **Like:** `useComments` owns each comment's like state, as in step 3.

### Step 6: Connect the tweet card

- **`Tweet.jsx`:** always show the action row, with the like button and a 💬
  button that opens the thread. Set `aria-expanded` on the 💬 button. Keep 🗑️ for
  your own tweets.
- **`Feed.jsx` and `ProfileView.jsx`:** pass `updateTweet` to each card.
- **`formatDate`:** move it out of `Tweet.jsx` so that comments can use it.

### Step 7: Update the docs

Update `README.md` and `FEATURES.md` in this repo. In your course notes, slides
28, 30, and 32 no longer match the code, and neither does the `useState` row on
slide 34. I don't change the slides unless you ask.

## Verification

Run `dotnet build` in the backend, and `npm run lint` and `npm run build` in the
frontend. Neither repo has automated tests for this code, so check the following
in the browser with two users, Ana and Ben:

1. Ana likes a tweet. The heart changes at once and is still set after a reload.
2. Ana likes a tweet, searches for something else, and clears the search. The
   like is still there.
3. Double-click the heart quickly. Only one request goes out.
4. Stop the API and click the heart. It changes back and shows an error.
5. Ben comments. The count goes up, and the comment is there after a reload.
6. Try an empty comment and a 200-character comment.
7. Ana likes Ben's comment, closes the thread, and reopens it. The like is there.
8. Ana deletes Ben's comment on her own tweet. Ben sees no 🗑️ on Ana's comments
   under her tweets.
9. Ben deletes a tweet while Ana has it open. Ana likes it and sees a clear
   message.
10. Repeat checks 1 and 5 on Profile, and check both themes.
11. In Swagger, as Ben, update and delete Ana's tweet. Both return `403`.
12. In Swagger, send two like requests at the same time. Neither returns `500`.

## Choices to confirm

You didn't specify these. Tell me if you want something different:

- Comments open under the tweet, not on a separate page, as in your notes.
- Each comment shows its posted time.
- Closing a thread discards an unfinished comment.
- Only the owner can edit or delete a tweet. Admins and moderators get no
  exception, because no such permission exists today.

## Backend follow-ups

These existed before this work, and step 1 doesn't include them:

- **Security:** `PUT` and `DELETE /api/users/{id}` have no permission check. Any
  signed-in user can edit another user.
- **Data loss:** `DELETE /api/users/{id}` deletes the user's tweets and likes, but
  not the user, and returns `404`. `UserRepository.DeleteUser` still uses an
  in-memory list.
- `page` and `pageSize` on the feed have no limits.
- `GET /api/tweets/{id}/comments` returns every comment. Add paging if threads
  get long.

## Out of scope

Mentions and notifications (day 2), replies to comments, editing comments, a
"who liked this" list, and live updates.
