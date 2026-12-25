<p align="center">
  <img src="images/banner.jpg" width="100%" alt="The Shield logo beside the Cyber Falcon, who holds the flag of Bahrain" />
</p>

<h1 align="center">درع البحرين الرقمي · Bahrain Digital Shield</h1>
<p align="center">A bilingual web game that teaches cybersecurity awareness through real decisions.<br /><span dir="rtl">لعبة ثنائية اللغة تعلّم الوعي بالأمن السيبراني بالممارسة.</span></p>
<p align="center">Created by <a href="https://www.linkedin.com/in/nahla-nabil-876597211"><b>Nahla Nabil</b></a>, Artificial Intelligence student, Arab Open University, Bahrain</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-0B2550?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-0B2550?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-0B2550?logo=tailwindcss&logoColor=white" />
  <img alt="Tested with" src="https://img.shields.io/badge/Tested_with-Vitest-C8102E?logo=vitest&logoColor=white" />
  <img alt="Languages: Arabic and English" src="https://img.shields.io/badge/UI-Arabic%20%7C%20English-C8102E" />
</p>

<h2><img src="images/h-overview.webp" width="100%" alt="Overview, نظرة عامة" /></h2>

Security instructions are usually read once and forgotten. This game turns them into situations the player has to live through: a message that looks official, a desk left unlocked, a caller in a hurry, an alert with the seconds running.

It is made for employees who are not technical, so the text is short, the buttons are large, and every wrong answer comes with an explanation.

<h2><img src="images/h-built.webp" width="100%" alt="What I built, ما أنجزته" /></h2>

- **A complete game** of five missions and ten exercises on a map of Bahrain, with points, five ranks and a printable certificate.
- **A voice interview** with nine branching situations that finds the player's level and suggests where to begin.
- **An AI chatbot** that checks suspicious messages, and AI review of the player's own written replies.
- **Two languages and two directions:** Arabic from right to left and English from left to right, on phones and computers.
- **The identity:** the name, the logo, the two characters and a three-minute film.

```mermaid
flowchart LR
  A["Sign in"] --> B["Interview<br/>or start from zero"] --> C["Map<br/>5 missions"] --> D["Points<br/>and ranks"] --> E["Certificate"]
  D --> C
  classDef page fill:#ffffff,stroke:#0B2550,stroke-width:2px,color:#0B2550
  classDef key fill:#C8102E,stroke:#8E0B20,color:#ffffff
  classDef srv fill:#0B2550,stroke:#0B2550,color:#ffffff
  linkStyle default stroke:#C8102E,stroke-width:2px
  class B,D page
  class A,C,E key
```

<h2><img src="images/h-tour.webp" width="100%" alt="A tour in pictures, جولة بالصور" /></h2>

<table>
  <tr>
    <td width="50%" valign="top"><img src="images/home.jpg" alt="Home page with the Falcon and the five missions" /><br /><b>Home</b><br />The Cyber Falcon welcomes the player.</td>
    <td width="50%" valign="top"><img src="images/choice.jpg" alt="Two cards: try the interview, or start from zero" /><br /><b>Choose a start</b><br />Test yourself, or begin at mission one.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="images/interview.jpg" alt="The Falcon asking a question in a video-call window" /><br /><b>Interview</b><br />Answer by voice or by tapping.</td>
    <td width="50%" valign="top"><img src="images/map.jpg" alt="Map of Bahrain with two missions finished" /><br /><b>Map</b><br />Each mission opens the next.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="images/inbox.jpg" alt="An inbox with four messages to sort" /><br /><b>Inbox</b><br />Which messages are real?</td>
    <td width="50%" valign="top"><img src="images/office.jpg" alt="An office scene with risks to find" /><br /><b>Office</b><br />Find the five risks.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="images/incident.jpg" alt="A timed security alert with three decisions" /><br /><b>Incident drill</b><br />Decide before the time runs out.</td>
    <td width="50%" valign="top"><img src="images/aman.jpg" alt="Mr Aman stamping a suspicious message as danger" /><br /><b>Mr Aman</b><br />Paste a message and he stamps it.</td>
  </tr>
</table>

<h2><img src="images/h-characters.webp" width="100%" alt="Two characters, الشخصيتان" /></h2>

<img src="images/characters.webp" width="100%" alt="Cyber Falcon, the hero who interviews and coaches the player, and Mr Aman, the chatbot who checks suspicious messages" />

<h2><img src="images/h-missions.webp" width="100%" alt="The five missions, المهام الخمس" /></h2>

<img src="images/missions.webp" width="100%" alt="The five missions: Digital Communications Harbour, Secure Operations Tower, Encryption and Network Oasis, Market of Masks, Digital Shield Fortress" />

<h2><img src="images/h-technology.webp" width="100%" alt="Technology, التقنيات" /></h2>

| Layer | Technology |
|---|---|
| Interface | React 19, TypeScript (strict), Tailwind CSS v4, Motion |
| Application | TanStack Start, Vite |
| Artificial intelligence | Google Gemini, called from the server only |
| Voice | Azure neural speech, with the browser's own voice as a fallback |
| Quality | Vitest, reduced motion, keyboard use, light and dark themes |

```mermaid
flowchart LR
  Content["Missions<br/>as data"] --> Engines["Exercise engines<br/>React"]
  Engines <--> Rules["Game rules<br/>plain TypeScript"]
  Rules --> Store[("Progress<br/>on the device")]
  Engines <--> Server["Protected server routes"] <--> AI["AI and speech"]
  classDef page fill:#ffffff,stroke:#0B2550,stroke-width:2px,color:#0B2550
  classDef key fill:#C8102E,stroke:#8E0B20,color:#ffffff
  classDef srv fill:#0B2550,stroke:#0B2550,color:#ffffff
  linkStyle default stroke:#C8102E,stroke-width:2px
  class Content,Engines,Rules,Store page
  class Server,AI srv
```

### The code in this repository

This is a selected part of the project. The rules of the game are here with their tests, and they run on their own. The interface files show how the exercises are written; they are for reading.

| File | What it does |
|---|---|
| [`src/game/flow.ts`](src/game/flow.ts) | One gate for every screen: what needs a signed-in player and what comes next |
| [`src/game/interview.ts`](src/game/interview.ts) | The branching interview: records answers, scores five skills, suggests a start |
| [`src/game/scoring.ts`](src/game/scoring.ts) | Points, mastery, difficulty levels and ranks |
| [`src/game/progress.ts`](src/game/progress.ts) | Saves and loads progress, and drops damaged saves and missions that could not have been played |
| [`src/game/accounts.ts`](src/game/accounts.ts) | Several players on one device, each with their own progress |
| [`src/game/content.sample.ts`](src/game/content.sample.ts) | One exercise written as data |
| [`src/components/games/`](src/components/games) | Two of the exercise engines |
| [`src/test/`](src/test) | The tests |

```sh
npm install
npm test
```

The full missions, the map, the AI instructions and the server protection are left out on purpose.

<h2><img src="images/h-rights.webp" width="100%" alt="Rights and notice, الحقوق والتنويه" /></h2>

**© 2026 Nahla Nabil. All rights reserved.** You may read this repository and link to it. Using the code, text, characters, logo or images needs written permission. See [LICENSE](LICENSE).

- A training prototype, not an official application. The logo is not an official emblem.
- All names, messages and links in the missions are fictional.
- Map outline: [geoBoundaries](https://www.geoboundaries.org) (CC BY 4.0).

<img src="images/closing.webp" width="100%" alt="Before you click, check. قبل أن تضغط، تحقّق" />
