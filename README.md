# Visual shot encyclopedia

A visual dictionary of camera and animation words. Each of the 139 terms has a small moving example, a plain definition, when to use it, and wording to copy into an AI image or video prompt.

It also has a shot mixer that writes a prompt and can show a person, a product or a car, ten short ready-to-type prompts, five scenes that combine several views, and a name-that-shot quiz.

## Open it

Download the folder and open `index.html` in Chrome or Edge. There is nothing to install. It needs an internet connection, because the 3D library and the fonts load from the web.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page layout, styling and fixed text |
| `entries.js` | Every entry: its words and the short function that films or draws its example. Also the five combined scenes |
| `set.js` | The 3D set: the street, the people, the dog, the van, the car, the valley, the animals, the sea bed, the take-apart camera and the lights |
| `app.js` | How the page works: cards, search, mixer, scene player, quiz and the shared 3D renderer |

## Add an entry

In `entries.js`, find the right category and add a line in this form:

```js
e('id', 'Name', 'Other names', 'What it is.', 'When to use it.', 'words for the prompt', { f: t => { S.idle(t); S.look(0, 0, 1.2, 1.4); } });
```

`S.look(angle around the subject, angle above it, metres of height in frame, height to aim at)` places the camera.

## Built with

Plain HTML, CSS and JavaScript, and [three.js](https://threejs.org) 0.158.0 (MIT licence). Made with Claude.
