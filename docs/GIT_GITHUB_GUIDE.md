# Git and GitHub Steps (Tasks 5, 10, 11, 12)

Do these yourself on your computer; your teacher grades your commit history.
Install Git first: https://git-scm.com

## One-time setup
git config --global user.name "Your Name"
git config --global user.email "you@example.com"

## Task 5 - Initialize the repository
cd study-planner
git init
git branch -M main

## Task 11 - Regular commits (make several, with clear messages)
git add index.html
git commit -m "Add HTML structure with all six sections"
git add css/style.css
git commit -m "Add styling with blue/purple theme"
git add js/script.js
git commit -m "Add navigation, tasks, schedule and progress logic"
git add README.md docs .gitignore images
git commit -m "Add README, requirements and screenshots"

## Task 12 - Branching and merging
git checkout -b feature/responsive-menu
(edit css/style.css, e.g. adjust the mobile menu)
git add css/style.css
git commit -m "Improve mobile menu spacing"
git checkout main
git merge feature/responsive-menu

Optional second branch for a bug fix:
git checkout -b fix/overdue-label
(edit, then add + commit)
git checkout main
git merge fix/overdue-label

## Task 10 - GitHub repository
1. On github.com click New repository, name it study-planner, keep it Public, do not add a README.
2. Then run:
git remote add origin https://github.com/2601545-del/study-planner.git
git push -u origin main
git push origin feature/responsive-menu

## Submit
Copy the repository link (https://github.com/2601545-del/study-planner) and submit it.
