# Symptom sketch

A web app that helps people show a doctor what they feel. They choose a symptom, pick the pictures that match, answer the questions a doctor is likely to ask, and get a one-page card with a sentence to say out loud. They can show it full screen, print it, share it or save it on the device.

A diary notes how much a symptom stops them each day and adds a short summary to the card. The app works in English and Simplified Chinese, and the card for the doctor is always in English. It can be added to a phone's home screen and then opens without the internet. A separate view tests whether people read each picture correctly.

This is a prototype: 21 symptoms and 146 pictures. The warning signs and questions are adapted from MedlinePlus. No clinician has checked the content yet, and no translator has checked the Chinese.

The [plan](https://claude.ai/artifact/Q6pQc3gwKmHLqPXaAtdvgZ) covers the stages and what each must prove. The link opens only for people it is shared with.

## Rules

Every change has to keep these:

- **It describes and never diagnoses.** It does not name a cause, rank danger or suggest treatment.
- **Warning signs come first.** Each symptom opens with its own warning signs and their source, and the emergency list is on the start page.
- **Health answers stay on the device.** There is no account and no server. Answers disappear when the page closes unless the person taps Save or adds a diary entry, and then they are kept in that browser only. They leave the device only when the person copies, shares, prints or downloads them. The page makes no requests to other sites.
- **The picture test holds nothing about the person.** It records which word was chosen for each picture. A tester's answers leave their device only as the code they choose to send.

## Open it

Open `index.html` in a browser. There is nothing to build or install. Working offline and adding it to a home screen need it to be served from a web address, or from `localhost` while developing.

## Run the 20-person picture test

Stage 1 of the plan: 20 people who haven't seen the site name the 19 pain and dizziness pictures. It passes when at least 15 pictures reach 66%.

1. Put the site online, then open it at `#picture-results`. That page has the link to send.
2. Each person opens the link (`#take-picture-test`) on their own phone, answers, and sends back the code they get.
3. Paste the codes into `#picture-results`, always in the same browser. Repeats are ignored. It shows each picture's score, what people chose instead, and whether the stage passed.

Changing a pain or dizziness drawing or word starts a new count: codes made with the earlier version are recognised and left out.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page and its styles |
| `symptoms.js` | The content: options, warning signs, comparisons and questions |
| `pictures.js` | The drawings |
| `zh.js` | The Chinese text. Its symptoms follow `symptoms.js` item by item, so change both together |
| `i18n.js` | Looks up translations. Answers are stored in English and translated only when shown |
| `store.js` | Saved cards, diary entries, backup and the calendar reminder |
| `stage1.js` | The 20-person picture test: its pictures, pass mark, result codes and scoring |
| `app.js` | The screens, the card text and the picture test |
| `sw.js`, `manifest.webmanifest`, `icons/` | Working offline and on the home screen. A new file the page needs must be added to the list in `sw.js` |
| `fonts/` | Atkinson Hyperlegible, under the SIL Open Font License |

## Test it

Needs Node 22.22.2 or newer in version 22, or 24.15 or newer in version 24.

```
npm install
npm test
```

The tests check that the content is complete and consistent, then use the page as a person would, from choosing a symptom to the finished card.
