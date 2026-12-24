# Shimla Aktar · academic portfolio

Plain HTML, CSS and JavaScript. No build step, no install. Open `index.html` in a browser to preview.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: name, intro, about, research interests, currently, education, contact |
| `research.html` | Cards for the 4 research projects |
| `research/thesis-mri.html` | Undergraduate thesis (structural MRI and youth mental health) |
| `research/breast-ultrasound.html` | Breast ultrasound across hospitals |
| `research/chest-xray.html` | Rare and unseen chest X-ray findings (no result numbers until submission) |
| `research/vae-music.html` | VAE clustering of hybrid-language music |
| `publications.html` | Manuscripts under review and in preparation |
| `projects.html` | Course and software projects |
| `cv.html` | Embedded CV PDF, download button, education, skills, honors, references |
| `404.html` | Page not found |

Contact (email, LinkedIn, GitHub) is in the footer of every page and in a section on Home.
Styles: `css/style.css`. Script (mobile menu, header border): `js/main.js`.

## Files to add yourself

- `assets/Shimla_Aktar_CV.pdf`: your CV (the CV page and buttons point here)
- `assets/profile.jpg`: your photo (already added)
- Research figures (optional): put them in `images/` and add `<img src="../images/name.png" alt="What the figure shows">` in the research page

## Placeholders

Every dashed orange box on the site is something still to fill in. Search the files for `class="todo"`.

## Publish on GitHub Pages

1. Create a repository named `shimla50.github.io`.
2. Upload all files in this folder (keep the folders).
3. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. The site goes live at https://shimla50.github.io. The Open Graph tags (LinkedIn preview) already use this address; if you use a different address, replace `https://shimla50.github.io/` in every HTML file.
