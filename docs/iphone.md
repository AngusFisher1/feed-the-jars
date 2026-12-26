# The iPhone app

The app is the same game as the website, built from the same code and wrapped with
[Capacitor](https://capacitorjs.com). Every file is inside the app, so it opens offline. It runs
on iPhones with iOS 16 or later. The website doesn't change: none of the app's code is in it.

What the app does differently (all of it goes through `src/ios/app.ts`):

- **Haptics** when a chip lands, comes back out, or finishes a pile.
- **Payday notifications** at 9 AM, scheduled on the phone. The website offers a calendar file.
- **The iPhone share sheet** for your split. Links point at the website, so anyone can open them.
- **A second copy of the save**, because iOS can clear a web view's storage when space runs low.

A budget started on the website doesn't move over by itself. Signing in on both does that.

## Put it on your iPhone

You need an [Apple Developer account](https://developer.apple.com/programs/) ($99 a year). You
don't need a Mac: GitHub builds the app and sends it to TestFlight, Apple's app for trying apps
before they're released.

Once, to set it up:

1. In [Identifiers](https://developer.apple.com/account/resources/identifiers/list), register an
   App ID with the bundle ID `com.angusfisher.feedthejars`. No extra capabilities.
2. In [App Store Connect](https://appstoreconnect.apple.com/apps), add a new iOS app with that
   bundle ID.
3. In App Store Connect, open Users and Access → Integrations and make a team API key with the
   **Admin** role. Signing without a Mac needs Admin. The key file downloads only once.
4. In this repo's Settings → Secrets and variables → Actions, add:

   | Secret                | What it is                                   |
   | --------------------- | -------------------------------------------- |
   | `APPLE_TEAM_ID`       | Your 10-character team ID, under Membership  |
   | `APP_STORE_KEY_ID`    | The key's ID                                 |
   | `APP_STORE_ISSUER_ID` | The issuer ID shown above the list of keys   |
   | `APP_STORE_KEY_P8`    | Everything in the `.p8` file, pasted as text |

Then, for each version: open the Actions tab, choose **Send to TestFlight**, and run it. Apple
takes a few minutes to process the build. Add yourself as an internal tester, install TestFlight
on your iPhone, and it appears there.

## Release it on the App Store

The listing needs screenshots, a description, and answers about privacy. The privacy policy is at
https://angusfisher1.github.io/feed-the-jars/privacy/. For the privacy questions, a player who
signs in shares an email address, a user ID and financial info (pay amounts), linked to them, used
only to make the app work, and never for tracking. `ios/App/App/PrivacyInfo.xcprivacy` says the
same.

## Work on it

`npm run build:ios` needs Node 24. It builds the game and copies it into `ios/`. On a Mac with
Xcode 27, `npx cap open ios` then opens the project. Without a Mac, open a pull request: the
**iPhone app** check builds it, plays it on a simulated iPhone, and keeps the screenshots.
