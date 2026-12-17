# Amirhossein Lotfalizadeh · Portfolio

[Open the portfolio](https://amir-ltf.github.io/) · [View or print my résumé](https://amir-ltf.github.io/resume.html) · [GitHub profile](https://github.com/Amir-ltf)

![Pixel illustration of Amirhossein coding at night](assets/night.png)

This site presents my work at Oskar General Trading LLC. I designed seven Odoo storefronts, independently built the Oskar B2B frontend and serve as the platform’s primary administrator. The commercial sites are linked examples of my work. This repository contains my personal portfolio.

## Inside the interactions

| Try it | Implementation |
| --- | --- |
| [Explore the storefronts](https://amir-ltf.github.io/#work) | [motion.js](motion.js) calculates the paths between Oskar and each brand as the layout changes. Scroll progress controls how much of each path is drawn. |
| [Load the cart](https://amir-ltf.github.io/#specialty) | [trolley.js](trolley.js) uses Three.js to render the cart. Wheel rotation follows distance divided by tire radius. Each box landing briefly compresses the suspension. |
| [Print the résumé](https://amir-ltf.github.io/resume.html) | [resume.html](resume.html) shares the site stylesheet, with separate print rules in [styles.css](styles.css). |

## Run locally

From the repository root, run `python -m http.server 8000` and open [localhost:8000](http://localhost:8000/). Use HTTP so the browser can load the 3D module. No build step or API key is required.

## Credits

[Three.js](assets/three-license.txt) · [Space Grotesk](assets/OFL-SpaceGrotesk.txt) · [DM Mono](assets/OFL-DMMono.txt). Brand marks belong to their respective owners.
