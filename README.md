# Kiwi Plus

A classroom prototype that puts lecture PDFs, programming exercises and AI feedback in one React workspace. Teachers can upload a lecture and set homework. Students can read the material, edit code and ask for help with a particular exercise.

```mermaid
flowchart LR
  T[Teacher] --> P[Lecture PDF]
  T --> H[Homework]
  P --> V[Student reader]
  H --> E[Monaco editor]
  V --> Q[Lecture questions]
  E --> F[Code feedback]
```

## Explore locally

Use Node.js with npm and Python in a virtual environment. From the repository root, run these commands in separate terminals.

```sh
npm ci
npm start
```

```sh
cd src/backend
python -m pip install -r requirements.txt
python app.py
```

Open http://localhost:3000 and try the teacher and student views with a sample PDF and a fictional assignment. The Flask API listens on port 5000. For optional AI and search features, copy `.env.example` to `.env` in the backend directory and supply your own keys. Requests can send content to external providers and incur charges.

## Code tour

- [Lecture reader](src/components/LectureViewer.js) and [lecture assistant](src/components/LectureAIHelper.js)
- [Assignment workspace](src/components/AssignmentPlatform.js) and [editor](src/components/CodeEditor.js)
- [Flask routes](src/backend/app.py) for file handling, feedback and search

This team project is shared as a local prototype. Uploads use shared local storage. Use fictional data and keep the service off public networks. Native code execution is disabled by default because the original runner executes submissions on the host without isolation. The UI also references /test_code and /readpdf, which this backend does not implement. No classroom records or credentials are distributed.
