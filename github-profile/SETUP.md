# Publishing the profile

Create a public GitHub repository named `simplyhasrat` under the account `simplyhasrat`. Copy `README.md` and the entire `assets` directory into the repository root, then commit them. GitHub displays the README on your profile.

The SVG artwork is stored locally and works without an image service. The tiles link to sections of the README. GitHub controls the surrounding page and may wrap the tiles on narrow screens. Profile READMEs do not run JavaScript or support the portfolio’s interactive tile expansion.

To change colors, lettering, or tile captions, edit `generate.py` and run `python3 generate.py` from this directory. Commit the regenerated SVG files along with your changes. Edit `README.md` to update the profile text and links.
