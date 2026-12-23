# Runbook: friend play

For the owner. It says how to turn friend play on, what to do now and then, and how to turn it off again. You do not need to know Cloudflare.

Friend play needs a small server. It runs at Cloudflare, on the free plan. The site itself stays where it is, on GitHub Pages. GitHub puts both online for you: first the site, then the server.

**Nothing is on yet.** Until you do the steps below, the site works as it always has, and the Friends page says that friend play isn't available.

## The values, and where each one goes

You will handle four values. This file names them and never shows one. Do not write them into a file of this project, a GitHub issue or a chat, and do not give them to Claude.

| Name | What it is | Where it goes | Secret? |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | lets GitHub put the server online | GitHub, as a **secret** | Yes |
| `CLOUDFLARE_ACCOUNT_ID` | says which Cloudflare account | GitHub, as a **secret** | Treat it as one |
| `GROUP_SECRET` | the code in your group's link | Cloudflare, as a **secret** of the server | Yes |
| `VITE_FRIENDS_URL` | the server's address | GitHub, as a **variable** | No, the site shows it to everyone |

## Turn it on

**About copying:** your Mac remembers only the last thing you copied. So type the names below by hand, and copy a value only right before you paste it.

Plan about 45 minutes, most of it waiting. Do the steps in this order. The server comes first, because the site needs its address.

### Step 1. Check that nothing changed yet

Do this once the friend-play work is on `main`, before you set anything up.

1. Open the repository on GitHub and click **Actions**. In the list on the left, click **Deploy**.
2. Wait until the newest run is done. It starts by itself after CI, and CI can take most of an hour.
3. Click the newest run. (To start one by hand: **Run workflow**, leave the branch on **main**, green button.)

**You should see** four green jobs: `build`, `deploy`, `verify` and `server`. Click `server`. Under "Is Cloudflare set up?" it says: "Friends server: skipped. Not set: CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID." The site works as before.

**If `server` is red or missing,** stop here. Something is wrong in the workflow, not in anything you did.

### Step 2. Look at your Cloudflare account

1. Sign in at https://dash.cloudflare.com and open **Workers & Pages**.
2. Find **Your subdomain**. It looks like `something.workers.dev`. If there is none yet, the page asks you to choose one. Any name will do. Everyone who uses the site can see it, so do not use anything private.
3. Your server's address will be `https://optcg-friends.something.workers.dev`, with your own subdomain in place of `something`. Write it down for steps 5 and 7.
4. Under **Account details**, find **Account ID**. Leave this page open, and do not copy it yet: you will copy it in step 4.

**You should see** the plan "Free" for Workers. Stay on it: on the free plan there is no bill.

If the list still shows `optcg-friend-play-trial`, that is the old test from December. You can delete it. It shares the daily free limits with the real server.

### Step 3. Make the token

1. In a new browser tab, open https://dash.cloudflare.com/?to=/:account/api-tokens (**Account API tokens**) and click **Create Token**.
2. Give it a name you will know later, such as "GitHub deploys the friends server".
3. Choose the template **Edit Cloudflare Workers**. In the list of permissions it may be under **Custom**.
4. If it asks for an account, choose only yours. If it asks for zones or websites, leave what is there.
5. For the expiration, **1 year** is a good choice. Put the date in your calendar: after it, the server cannot be updated until you make a new token.
6. Click through to the end and click **Create Token**.

**You should see** the token once, and never again. Leave the page open until step 4 is done. If you lose it, delete that token and make a new one.

### Step 4. Give GitHub the token and the account ID

1. In the repository on GitHub, open **Settings**, then **Secrets and variables**, then **Actions**.
2. On the **Secrets** tab, click **New repository secret**. Type the name: `CLOUDFLARE_API_TOKEN`. Copy the token from the page of step 3, paste it as the secret, and click **Add secret**.
3. Click **New repository secret** again. Type the name: `CLOUDFLARE_ACCOUNT_ID`. Copy the account ID from the page of step 2 with the button next to it, paste it as the secret, and click **Add secret**.

**You should see** both names in the list, without their values. The names must match letter for letter.

### Step 5. Put the server online

1. On GitHub, open **Actions**, then **Deploy**, and click **Run workflow**. Leave the branch on **main** and click the green button. Never choose another branch here: Deploy would try to put that branch on the live site.
2. Wait about 5 minutes and open the new run.

**You should see** `server` green, now with a step "Deploy the friends server". Near the end of that step is the server's address. It should be the one from step 2.

3. Open that address in your browser. **You should see** one short line like `{"engine":"…","data":"…"}`. The server is running. A brand-new address can take a few minutes to answer.

**If `server` is red,** open the step and read the last lines:

| It says something like | Do this |
|---|---|
| Authentication error, or code 10000 | The token or the account ID is wrong. Repeat steps 3 and 4. |
| "You need to register a workers.dev subdomain" | Repeat step 2, point 2. |
| `server` still says "skipped. Not set: …" | That name is missing or misspelled. Repeat step 4. |
| Anything else | Run it once more. If it stays red, give Claude the last lines. GitHub hides the secrets in them. |

The site is not touched by any of this.

### Step 6. Make the group's secret

The secret is a long random text. Your own Mac makes it, so it is sent nowhere.

1. Open **Terminal** on your Mac, paste this line and press Return:

   ```
   openssl rand -hex 32 | pbcopy
   ```

   **You should see** nothing at all. The secret is now on your clipboard, in place of the line you copied.
2. Paste it into your password manager, as a new entry named "OPTCG friends group", and save. **You should see** 64 letters and digits. If you see the line itself, press Return in Terminal first, then paste again.
3. In Cloudflare, open **Workers & Pages**, click **optcg-friends**, then **Settings**.
4. Under **Variables and Secrets**, click **Add**. Type: **Secret**, not Text. Type the name: `GROUP_SECRET`. For the value, copy the secret from your password manager and paste it. Click **Deploy**.

**You should see** `GROUP_SECRET` in the list, with its value hidden. Later deploys keep it.

**If it is missing,** or spelled another way, everyone who opens the link reads "This group link doesn't work."

(If you prefer Terminal: in the project's `server` folder, `npx wrangler login`, then `npx wrangler secret put GROUP_SECRET`. It does the same.)

### Step 7. Tell the site where the server is

1. On GitHub, open **Settings**, **Secrets and variables**, **Actions**, and this time the **Variables** tab.
2. Click **New repository variable**. Type the name: `VITE_FRIENDS_URL`. Value: the server's address, with `https://` in front and nothing after `.workers.dev`.
3. Run **Deploy** once more, as in step 5.

**You should see** all four jobs green. On the site, **Settings** now has a section called **Friends**. If it is not there, reload the page. If the site offers an update, accept it.

**If `build` is red** and says "VITE_FRIENDS_URL must be the friends server's origin", the address has a typo or something after `.workers.dev`. Correct the variable and run Deploy again. The old site stays online in the meantime, but no update of the site can go out until this is fixed.

### Step 8. Make the link and try it

1. In Terminal, paste this line and press Return. It asks for the secret.

   ```
   read -rs "k?Paste the secret, then press Return: "; echo; if [[ $k =~ '^[0-9a-f]{64}$' ]]; then echo "https://chrisdevine00.github.io/optcg-sim/friends#k=$k" | pbcopy; echo "The link is on your clipboard."; else echo "That was not the secret. Nothing was copied."; fi; unset k
   ```

2. Now copy the secret from your password manager, paste it in Terminal and press Return. Nothing shows while you paste. **You should see** "The link is on your clipboard." If it says "That was not the secret", do point 1 again.
3. Paste the link into the same entry of your password manager and save. **You should see** a link that ends in `#k=` and then 64 letters and digits. If anything else comes after `#k=`, the link is wrong: do point 1 again.
4. Open the link on your computer. **You should see** a page that asks for your name. The secret disappears from the address bar at once. That is meant to be so.
5. Type a name and click **Join**. **You should see** "You're in the group as" and your name.
6. Open the same link on your iPad and join under another name. Each device should now show the other one as **Online**.
7. Challenge yourself, accept, pick a deck on each device, and play a few turns.

**If it says "This group link doesn't work",** the secret in the link and the one at Cloudflare differ. First look at the link in your password manager: after `#k=` it must have the same 64 letters and digits as the secret there. If not, repeat this step from point 1. If it has, put the secret into Cloudflare again: step 6, points 3 and 4, with **Edit** in place of **Add**. Then wait 5 minutes and open the link again.

**If it says "Friend play isn't available right now",** open the server's address as in step 5. If it does not answer, look at the last Deploy run.

## Share the link

Send the link to each friend in a private message.

**Never post it in public.** Whoever has the link is in the group. They see everyone's name and who is online. They can join under a name that is already taken, and their games use up your free limits. There are no passwords behind it.

On an iPad with the app on the Home Screen, a friend copies the link, opens the app, and goes to **Settings**, then **Friends**, to paste it.

## Change the link

Do this if the link got out, or if someone should no longer be in the group. One person alone cannot be removed.

1. Make a new secret, as in step 6, points 1 and 2. Save it over the old one.
2. In Cloudflare, open **optcg-friends**, **Settings**, **Variables and Secrets**. Edit `GROUP_SECRET`: copy the new secret from your password manager, paste it, and click **Deploy**. Do not just delete the old one: pages that are open would then go on.
3. Make the new link, as in step 8, points 1 to 3. Wait 5 minutes, then send it to your friends: until then the server can still refuse it. If a friend reads "This group link doesn't work." with the new link, they reload the page and open the link again.

What happens then:
- Nobody can join with the old link anymore, as soon as Cloudflare has the new secret everywhere. That takes seconds.
- A Friends page that is open says "This group link doesn't work", usually within 2 minutes and at the latest after about 6. That includes one that nobody touches. Until then it can still show who is online. After that it gets nothing more.
- A device that is asleep or offline keeps the last list on its screen until it wakes up. It gets nothing new.
- Games in progress are over. Nobody can go back to one after leaving or reloading its page. On a page that is open the board stays, and after at most about 6 minutes the next move is refused.
- Everyone has to open the new link and join again. If the site asks, they choose **Join the new group**.
- The server deletes the old names and games within about a week.
- Finished games stay in each player's own History.

## What a new version of the site does to open games

Every change that reaches `main` goes online by itself: first the site, about 3 minutes later the server. A game that is being played at that moment can run on the old version of the server for up to 5 more minutes.

**If the change is only about looks or texts,** open games go on. A player may read "Connection lost. Trying to reconnect…" for a moment.

**If the change touches the rules engine or the cards,** and that includes the weekly card updates:
- For those few minutes the site is newer than the server. Whoever opens or reloads a game reads "Update to keep playing" with a **Reload** button. Reloading does not help yet, and it does no harm. The page never reloads by itself. Wait a few minutes and press it again.
- After that, open games may end: "This game ended because the site was updated." A game goes on if neither the rules engine nor a card of its two decks changed. Nobody wins. Both players can press **Rematch**, and the game is in History as Unfinished.

So do not merge anything while friends are playing.

**If "Update to keep playing" stays for more than 15 minutes,** the server did not get its update. Until it does, friend games do not work. Everything else on the site does.

1. On GitHub, open **Actions**, then **Deploy**.
2. Open the newest run that is not skipped as a whole. A run where every job is gray and skipped belongs to a change that failed its tests. Nothing of it went online, so pass over it.
3. Look at `server` in that run. If it is not green, do this:

| What you see | What to press |
|---|---|
| `server` is red | **Re-run jobs**, then **Re-run failed jobs** |
| `server` is skipped, and `build`, `deploy` or `verify` is red | The same. `server` runs again with them. |
| `server` or the whole run is canceled | **Re-run jobs**, then **Re-run all jobs** |
| `server` is green, but says "skipped. Not set: …" | A secret is missing. Repeat step 4, then **Re-run jobs**, **Re-run all jobs**. |
| Still not green after that | Give Claude the last lines of the job that is red. |

Do this only in that newest run. An older one would put an older site and server online.

## What the free plan allows

**About 40 very long games a day, or about 60 ordinary ones.** A group of friends will not get near that.

How that is worked out:

| Free each day | A very long game (300 moves) uses | So per day |
|---|---|---|
| 100,000 saved values ("rows written") | about 2,500 | about 40 games |
| 100,000 requests | about 330 | about 300 games |

- The first line is the real limit. In 8 test games on 2026-12-23 the server saved about 6 values for each move. It saves up to 2 more when a player takes longer than 10 seconds, and about 100 at the end of a game. An ordinary game in the December trial had about 180 moves, which makes about 1,600.
- For requests, 20 messages count as 1. A slow move costs 1 more.
- While a game is on, the server also looks about once a minute whether both players are still there. That costs up to 72 requests and 72 saved values an hour (up to 120 with the page in the background).
- Together, all games may take up 5 GB. That is far more than a week of games needs.

**What happens at the limit:** the server says no until midnight UTC (7 p.m. in New York in winter, 8 p.m. in summer). The Friends page says "Friend play isn't available right now. Try again later." An open game says "Connection lost. Trying to reconnect…" and goes on after the reset. There is no bill on the free plan. The rest of the site is not affected.

To see how much is used, open **Workers & Pages** and then **optcg-friends**, tab **Metrics**.

## Read the server's logs

1. In Cloudflare, open **Workers & Pages**, **optcg-friends**, then **Observability**.
2. Look for lines marked as errors.

The server writes only a few fixed sentences, such as "GroupRoom: a message failed" or "GameRoom: a saved game does not replay". They hold no names, no cards and no secret, so you can copy them to Claude. One now and then is nothing to worry about: the players' devices reconnect by themselves. Cloudflare keeps the lines for 7 days at most.

**Be careful with the live views.** The command `wrangler tail`, and **Live** under **Logs** in Cloudflare, can show the full address of each connection. The group's secret is in it. Do not use them while you share your screen, and do not copy anything from them. If it happened anyway, change the link.

## Turn friend play off

**For a while:**
1. On GitHub, delete the variable `VITE_FRIENDS_URL`.
2. Run **Deploy** on `main`.

The site is now as it was before. People who joined still have a Friends link, and it says that friend play isn't available. The server goes on running without visitors: it deletes the games within about a week and keeps the names. To turn friend play on again, repeat step 7.

**For good,** after those two steps:
1. On GitHub, delete the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. If you skip this, the next change to the site puts the server online again.
2. In Cloudflare, open **optcg-friends**, then **Settings**. At the bottom, click **Delete**. This deletes the server with all names and open games, and cannot be undone. Finished games in each player's own History stay. **You should see** no `optcg-friends` anymore, neither in **Workers & Pages** nor under **Durable Objects**. If something is left under Durable Objects, give Claude a screenshot of it.
3. In Cloudflare, delete the token from step 3.

## Sources

Read on 2026-12-23. Cloudflare and GitHub change their pages now and then, so a button may have another name by the time you read this.

- Free limits: https://developers.cloudflare.com/durable-objects/platform/pricing/ (page of 2026-12-11) and https://developers.cloudflare.com/workers/platform/limits/ (2026-12-22)
- Token and account ID: https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/ (2026-10-18), https://developers.cloudflare.com/fundamentals/api/get-started/create-token/ (2026-12-18), https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/ (2026-08-03)
- The address: https://developers.cloudflare.com/workers/configuration/routing/workers-dev/ (2026-11-06)
- The group's secret: https://developers.cloudflare.com/workers/configuration/secrets/ (2026-12-22). That deploys keep it: the help of the installed wrangler 4.177.0 ("secrets are never deleted by deployments").
- Open games on a new version: https://developers.cloudflare.com/durable-objects/deployments/durable-objects-code-updates/ (2026-10-30)
- Deleting the server deletes what it stored: https://developers.cloudflare.com/workers/wrangler/commands/workers/ ("Delete your Worker and all associated Cloudflare developer platform resources"). That page is about the command. The button in the dashboard should do the same, which is why that step has a check.
- Logs: https://developers.cloudflare.com/workers/observability/logs/workers-logs/ (2026-12-22) and https://developers.cloudflare.com/workers/observability/logs/real-time-logs/ (2026-11-30)
- Backups of up to 30 days (said on the About page): https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/ (2026-12-22)
- GitHub secrets, variables and running a workflow: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets, https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables, https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow
- Running a job again, with the jobs that wait for it: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs
- How soon an open page is turned away after a new link: 5 minutes at most until the server uses the new secret (the page on open games above), and it looks at every open page at least every 75 seconds (`server/src/timing.ts`)
- How long the server keeps things: `server/src/timing.ts`
