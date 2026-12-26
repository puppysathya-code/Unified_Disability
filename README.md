# Tamil Nadu Inclusive Disability Welfare Portal — Next.js Frontend

**தமிழ்நாடு மாற்றுத்திறனாளிகள் ஒருங்கிணைந்த நல இணையதளம் (Next.js App Router)**

Upgraded Next.js 15 + React 19 + TypeScript frontend for all **38 districts of Tamil Nadu**, maintaining full **Tamil & English bilingual parity**, **WCAG 2.2 AA/AAA**, **GIGW 3.0**, **IS 17802**, **WAI-ARIA 1.2**, and **RPwD Act 2016** compliance.

## App Router Pages

- `/` — Home, helplines (`1800-425-0111`, Video/Sign `97007-99993`, WhatsApp `94999-33703`), statistics & audit highlights
- `/districts` — All 38 Tamil Nadu districts with search, 5 regional zone filters, verified `.nic.in` links & accessible detail modal
- `/schemes` — HTML-first welfare schemes & instant Eligibility Finder with Read-Aloud audio
- `/rights` — Step-by-step UDID application guide, all 21 RPwD Act 2016 disabilities table & accessible FAQ
- `/grievance` — Accessible help, grievance & barrier report form with error summary and local demo reference ID
- `/accessibility` — Portal review findings, compliance matrix & keyboard shortcuts guide

## Running Locally

```powershell
# Using portable Node.js installed in scratch/tools (or your system Node.js)
$env:PATH = "C:\Users\CS\.gemini\antigravity\scratch\tools\node-v22.24.0-win-x64;" + $env:PATH
npm.cmd run dev
```

Open `http://localhost:3000/`.
