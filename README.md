# Tic Tac Toe

A browser-based Tic Tac Toe game built as part of [The Odin Project](https://www.theodinproject.com/) JavaScript curriculum.

**[Live Demo →](https://mahmoud-badi.github.io/Tic-Tac-Toe/)**

![Tic Tac Toe screenshot](tic-tac-toe-ss.png)

## About

This project focuses on applying the **factory function** and **module pattern (IIFE)** to keep code organized and avoid polluting the global scope. Each concern lives in its own module with a clear responsibility.

## Architecture

```
createPlayer(name, marker)   — factory function, called twice for X and O
Gameboard                    — IIFE, owns the board array and mutation methods
GameController               — IIFE, handles turn logic, win/tie detection
DisplayController            — IIFE, handles all DOM updates and event listeners
```

The key rule: **DisplayController is the only module that touches the DOM.** The others are pure logic with no knowledge of HTML.

## Features

- Two-player local game with custom names
- Score tracking across rounds
- Win detection with highlighted winning cells
- Tie detection
- New round without resetting scores
- Fully keyboard accessible

## Stack

- Vanilla HTML, CSS, and JavaScript. no libraries or frameworks

## How to Run

Open `index.html` in a browser.
