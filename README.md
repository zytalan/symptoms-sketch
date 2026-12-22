# Symptom sketch

A web page that helps people show a doctor what they feel. They choose a symptom, pick the pictures that match, answer the questions a doctor is likely to ask, and get a one-page card with a sentence to say out loud. A second view tests whether people read each picture correctly.

This is a prototype: 21 symptoms and 146 pictures. The warning signs and questions are adapted from MedlinePlus. No clinician has checked the content yet.

The [plan](https://claude.ai/artifact/Q6pQc3gwKmHLqPXaAtdvgZ) covers the stages and what each must prove. The link opens only for people it is shared with.

## Rules

Every change has to keep these:

- **It describes and never diagnoses.** It does not name a cause, rank danger or suggest treatment.
- **Warning signs come first.** Each symptom opens with its own warning signs and their source, and the emergency list is on the start page.
- **Health answers stay on the device.** There is no account, and answers disappear when the page closes. The picture test keeps only its totals, in the browser's local storage. The page loads one web font from Google, which receives no answers.

## Open it

Open `index.html` in a browser. There is nothing to build or install.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page and its styles |
| `symptoms.js` | The content: options, warning signs, comparisons and questions |
| `pictures.js` | The drawings |
| `app.js` | The screens, the card text and the picture test |

## Test it

Needs Node 22.22.2 or newer in version 22, or 24.15 or newer in version 24.

```
npm install
npm test
```

The tests check that the content is complete and consistent, then use the page as a person would, from choosing a symptom to the finished card.
