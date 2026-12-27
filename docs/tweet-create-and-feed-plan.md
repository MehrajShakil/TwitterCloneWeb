# Create tweet and tweet feed: frontend plan

Status: implemented on `features/create-tweet-and-feed`, including the `hasMore` backend fix.

## Goal

Signed-in users post tweets and read everyone's tweets from the API instead of
`localStorage`. The Profile page shows the user's own tweets from the same API.

## Your decisions

| Topic | Decision |
| --- | --- |
| Paging | **Load more** button. Needs a small backend fix first. |
| Tweet length | 200 characters. The frontend changes to match the backend. |
| Card actions | Hide reply, retweet, and like. Keep delete, on your own tweets only. |
| Profile page | Included. Remove the **Likes received** stat. |

## Current state

### Backend

All endpoints require a bearer token.

| Endpoint | Used for | Returns |
| --- | --- | --- |
| `GET /api/tweets/feed?page=1&pageSize=20` | Home feed | `{ tweets, page, pageSize, hasMore }`, newest first |
| `GET /api/tweets?userId={id}` | Profile page | Array of tweets, newest first, not paged |
| `POST /api/tweets` with `{ content }` | Create | `201` and the new tweet, or `400` |
| `DELETE /api/tweets/{id}` | Delete | `204`, or `404` |

Each tweet has `id`, `userId`, `content`, `createdAt`, `modifiedAt`,
`authorName`, `authorUsername`, and `authorAvatarUrl`. The create response
includes the author fields, so the frontend can show it without a second request.

### Frontend

- `services/api.js` already handles the base URL, token, errors, and expired
  sessions. The tweet work reuses it.
- `hooks/useTweets.js` still stores tweets in `localStorage`. Home and Profile
  both use it.
- `useTweets` reads `users` from `useAuth()`, but `AuthProvider` no longer
  provides `users`. Displaying a tweet that you posted therefore throws an
  error. This plan replaces the hook, which removes the problem.
- `toUser()` in `services/api.js` drops `createdAt`, so Profile shows
  "Joined Invalid Date".

## Prerequisite: fix `hasMore` in the backend

`hasMore` is always `false`, so the **Load more** button would never appear.
`TweetService.GetFeed` checks `tweets.Count > pageSize`, but asks the repository
for only `pageSize` rows.

Fix: in `TweetService.GetFeed`, request `pageSize + 1` rows. The existing
`Take(pageSize)` already trims the extra row.

## Data flow

```
Home     -> Feed        -> useFeed        \
                                           -> services/tweets.js -> api() -> API
Profile  -> ProfileView -> useUserTweets  /
```

Two small hooks replace `useTweets`, because one list is paged and the other
isn't. A single hook would need a branch in almost every function.

## Implementation steps

### Step 1: Add the tweet service

Create `services/tweets.js` with:

- Four functions: get a feed page, get one user's tweets, create, and delete.
- A `toTweet` mapper, like the existing `toUser`. It converts the API fields to
  the names that the card uses: `id`, `authorId`, `name`, `username`, `handle`,
  `avatar`, `text`, and `createdAt`.
- The shared constants: maximum length 200 and page size 20.

In `services/api.js`, add `createdAt` to `toUser`.

### Step 2: Add the hooks

Create `hooks/useFeed.js`. It exposes the tweets, `loading`, `loadingMore`,
`error`, `hasMore`, and the actions to add, delete, load more, and retry.

- **First load:** fetch page 1. Ignore a response that arrives after the page
  closes, as `UserRolesTable.jsx` does.
- **Add:** call the API, then put the returned tweet at the top. Return
  `{ error }` on failure, as `AuthProvider` does.
- **Delete:** remove the tweet after the API confirms. Treat `404` as already
  deleted.
- **Load more:** posts and deletes shift the API's pages, so a plain page
  counter can repeat or skip tweets. Instead:
  1. Request page `floor(loaded tweets / 20) + 1`.
  2. Append only tweets whose `id` isn't already in the list.
  3. If nothing was new and `hasMore` is `true`, request the following page.

Create `hooks/useUserTweets.js` with the same loading, error, retry, and delete
behavior, but no paging.

Both hooks set `isMine` by comparing `authorId` with the signed-in user's `id`.

### Step 3: Update the tweet box

In `components/tweet/NewTweet.jsx`:

- Use the shared 200-character limit.
- Wait for the API. While it's sending, block a second submit from the button
  and from Ctrl+Enter, and show "Posting…".
- Clear the text and draft only on success. On failure, keep the text and show
  the error under the box.
- Disable **Tweet** when the text is over the limit. A saved draft from the old
  280 limit can be too long, and `maxLength` doesn't shorten it.

### Step 4: Update the tweet card

In `components/tweet/Tweet.jsx`:

- Remove reply, retweet, like, and the image. The API returns none of them.
- Show the posted time from `createdAt`.
- Keep delete for `isMine`. Ask for confirmation, because the delete is now
  permanent, and disable the button while it runs.

Remove the unused styles from `Tweet.module.css`.

### Step 5: Connect the Home feed

In `components/tweet/Feed.jsx`, use `useFeed` and show these states:

| State | What the user sees |
| --- | --- |
| First load | "Loading tweets…" |
| First load failed | Error message and **Try again** |
| No tweets | The existing "No tweets yet" message |
| More available | **Load more**, disabled while loading |
| Load more failed | Error by the button. Loaded tweets stay visible. |

- Keep search, but label it "Search loaded tweets". It filters only what's
  loaded, because the API has no search.
- Remove the tweet count from the tab title. The API doesn't return a total.

Add the new styles to `Feed.module.css`.

### Step 6: Connect the Profile page

In `components/user/ProfileView.jsx`:

- Use `useUserTweets`, with loading, error, and empty states.
- Remove **Likes received**. Keep the tweet count, which is accurate because
  this endpoint returns every tweet.
- Hide the "Joined" line when `createdAt` is missing. Existing sessions don't
  have it until the next sign-in.

### Step 7: Clean up

- Delete `hooks/useTweets.js`. Keep `useLocalStorage.js`, which the theme uses.
- Remove the sample `tweets` from `data/data.js`.
- Update the outdated comment in `app/(main)/home/page.jsx`.
- Update the tweet and data storage sections in `README.md` and `FEATURES.md`.

## Verification

Run `npm run lint` and `npm run build`. The project has no test framework, so
check the following in the browser with the API running:

1. Post a tweet. It appears at the top and is still there after a reload.
2. Sign in as a second user. The tweet is visible, without a delete button.
3. Check that empty, 200-character, and over-limit text behave correctly.
4. Stop the API and post. The text stays and an error appears.
5. With more than 20 tweets, load more until the button disappears. Confirm that
   no tweets repeat or go missing, including after a post and after a delete.
6. Delete a tweet on Profile, then return to Home. It's gone from both.
7. Open Profile after a new sign-in. The join date and tweet count are correct.
8. Let the token expire, then load the feed. The app goes to `/login`.

## Choices to confirm

You didn't specify these. Tell me if you want something different:

- The card shows the posted time.
- Delete asks for confirmation.
- Search stays, and covers loaded tweets only.
- Returning to Home reloads the newest page.

## Backend follow-ups

These don't block the frontend:

- **Security:** `PUT` and `DELETE /api/tweets/{id}` don't check the owner. Any
  signed-in user can change or delete any tweet. Hiding the button doesn't
  prevent this, so fix it before you share the app.
- `page` and `pageSize` have no limits. For example, `page=0` produces a
  negative offset.
- `LikeRepository` keeps likes in a list that's recreated on every request.
  Likes need a database table before the like button can return.

## Out of scope

Editing tweets, images, likes, retweets, replies, server-side search, and live
updates.
