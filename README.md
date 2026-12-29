# August Tales Cafe

A single page for table QR codes. All site assets use relative paths. Open `index.html` in a browser to preview it. There is no build step, package installation or server requirement.

## Edit the menu

**Before sharing with customers**, check the nine dish names against the cafe menu and confirm all other details. The photo supplied the names only. Prices, vegetarian status, descriptions, tags and category assignments are examples.

1. Open [menu.js](./menu.js). Each cuisine has an intro and a list of groups. Each group contains a `dishes` array.
2. Edit a dish or copy one into the appropriate array. Separate entries with a comma. For example, the following is a sample entry.

   ```js
   {
     name: "Ragda Pani Puri",
     description: "Crisp puris, warm white peas and tangy mint water.",
     price: 145,
     veg: true,
     tag: "Chef's Special"
   }
   ```

   - Enter the price as a number in rupees. The page adds ₹.
   - Use `veg: true` for vegetarian and `veg: false` for non-vegetarian. This controls the symbol and the **Veg only** filter. Confirm ingredients with the kitchen, including eggs in baked goods.
   - Use `"Chef's Special"` or `"Spicy"` for the optional tag. Remove the tag line for an untagged dish.
   - Edit section titles and group names as needed. Keep the four cuisine IDs unchanged so the navigation icons still match.
3. Once you have checked every entry, change `const sampleMenu = true;` to `const sampleMenu = false;` to remove the sample notice.
4. Save and refresh. Try a search with and without **Veg only** and check the prices on a phone.

## Enable GitHub Pages

1. Commit and push the site files, including `logo.svg` and the `fonts/` and `photos/` folders, to the repository's `main` branch.
2. On GitHub, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**.
3. Select **main** and **/ (root)**, then **Save**.
4. Wait for the Pages deployment to finish. Open the URL shown in Settings on a phone. The expected project URL is `https://shreyanshg1729.github.io/augusttalescafe/`.
5. Use the verified Pages URL in the table QR code. Further changes pushed to the same branch update the menu at that address.

## Artwork and fonts

`logo.svg` is a compact interpretation of the cafe's AT cat monogram. The header illustrations and icons are inline SVG in `index.html`. The Google Fonts families Young Serif and Figtree are served locally as WOFF2 files from Fontsource. Their SIL Open Font Licenses are included in [fonts](./fonts/).
