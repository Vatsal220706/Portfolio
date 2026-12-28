# Vatsal's Portfolio

My personal portfolio website, built with plain HTML, CSS and JavaScript. It covers my education, skills, projects and certifications, and has a working contact form.

![Home screen of the portfolio](images/project-portfolio.webp)

## Features

- **Interactive hero:** a network of dots and lines drawn on a canvas. Moving the cursor over it draws a golden path to my photo, found with Dijkstra's algorithm.
- **Education timeline:** a golden line that fills in as you scroll.
- **Scroll effects:** section reveals, a progress bar and a navbar that highlights the current section.
- **Cursor effects:** a soft glow that follows the mouse and lights up the cards.
- **Contact form:** checks each field, shows clear error messages and sends through Formspree.
- **Responsive layout:** works on phones, tablets and desktops, with a full-screen menu on small screens.
- **Accessibility:** keyboard navigation, visible focus styles, a skip link and support for reduced motion.

## Built with

- HTML5
- CSS3 (Grid, Flexbox, custom properties)
- JavaScript (Canvas, Intersection Observer, Fetch)
- [Formspree](https://formspree.io) for contact form messages

There are no frameworks and no build step.

## Run it locally

1. Clone the repository:

   ```bash
   git clone https://github.com/Vatsal220706/Portfolio.git
   cd Portfolio
   ```

2. Open `index.html` in a browser, or open the folder in VS Code and click **Go Live** with the Live Server extension.

## Project structure

```
Portfolio/
├── index.html      Page content
├── style.css       Colours, layout and responsive styles
├── script.js       Animations, menu and contact form
├── fonts/          Self-hosted fonts
└── images/
    └── icons/      Technology logos
```

## Customise it

- **Colours:** edit the variables under `:root` at the top of `style.css`.
- **Contact form:** replace `FORM_ENDPOINT` at the top of `script.js` with your own Formspree link.
- **Projects:** copy an `<article class="project">` block in `index.html` and change its text and `data-category`. Filter buttons appear once there are two or more categories.

## Credits

- Icons: [Devicon](https://devicon.dev) (MIT License). Logos belong to their respective owners.
- Fonts: Bricolage Grotesque and Instrument Sans (SIL Open Font License)

## Contact

- [LinkedIn](https://www.linkedin.com/in/vatsal-jaroli/)
- [GitHub](https://github.com/Vatsal220706)
