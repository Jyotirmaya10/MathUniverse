# MathUniverse

MathUniverse is an interactive mathematics workspace for exploring geometric properties and plotting mathematical functions.

## Features

- **Interactive Geometry Lab:** 11 two-dimensional shapes and 10 three-dimensional shapes, with dimension inputs, live SVG diagrams, formula explanations and calculated measurements.
- **Graphing Calculator:** Plot multiple functions, show or hide expressions, zoom and pan, adjust axis ranges, evaluate functions, estimate derivatives and definite integrals, and inspect approximate roots and intersections.
- Light and dark themes with saved preference. Select All sides equal to enter an equilateral triangle using one side. Expand the plot and press Escape to restore it.

## Run locally

The project uses JavaScript ES modules, so serve the folder through a local web server rather than opening `index.html` directly from the file system.

With Python 3:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

Alternatively, with the included npm script:

```bash
npm run serve
```

No package installation is required for the application itself.

## Technologies

- HTML5, CSS3 and vanilla JavaScript (ES modules)
- SVG for dynamically generated geometry diagrams
- [Math.js](https://mathjs.org/) for safe mathematical expression parsing and numerical evaluation
- [Plotly.js](https://plotly.com/javascript/) for interactive function plots
- Google Fonts for DM Sans and Space Grotesk

Math.js and Plotly.js are loaded from public CDNs, so the graphing calculator requires an internet connection when the page is opened. The geometry calculator and the rest of the interface run locally.

## Project structure

```text
MathsUniverse/
├── index.html
├── assets/
│   ├── css/
│   │   └── app.css
│   └── js/
│       ├── app.js
│       └── geometry.js
├── tests/
│   └── geometry.test.js
├── package.json
├── .gitignore
└── README.md
```

## Run the geometry tests

Node.js 18 or later is recommended.

```bash
npm test
```

The tests cover the 21 shape calculation definitions and representative invalid-dimension cases.

## Notes

- Geometry results are rounded for display; calculations use JavaScript floating-point numbers.
- The triangular pyramid uses an equilateral base and an apex directly above the base centre.
- The graphing calculator uses radians for trigonometric functions. `log(x)` is base 10 and `ln(x)` is the natural logarithm.
- Roots, intersections, derivatives and definite integrals are numerical approximations. Numerical root scanning can miss tangential roots and discontinuities.
