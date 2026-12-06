# Blog JSON authoring

The Blog Editor supports one JSON object per article. Use **Copy Blog Master Prompt** in Admin → Blog → New Article to generate the object, then upload a `.json` file or paste it into the JSON import panel and choose **Validate & Import JSON**.

## Image workflow

Images are intentionally excluded from the JSON contract:
- Choose the featured/hero image manually in the editor.
- Choose the social sharing image manually, or leave it empty to use the featured image.
- For inline images, the JSON may include an `image_placeholder` block with descriptive `alt` text. The importer inserts a visible marker at that exact position. Replace or remove every marker, and upload/insert the image manually using the inline image uploader.
- The editor blocks saving while an image placeholder marker remains. It never publishes automatically during import.

## JSON shape

```json
{
  "title": "A useful article headline",
  "slug": "useful-article-headline",
  "author": "CraftColoring Team",
  "category": "Parenting & Kids Activities",
  "excerpt": "A concise summary for the blog card and search preview.",
  "readTime": "5 min read",
  "tags": ["kids activities", "coloring ideas"],
  "sections": [
    {
      "id": "introduction",
      "heading": "Introduction",
      "content": [
        { "type": "paragraph", "text": "Write an original and helpful introduction." }
      ]
    },
    {
      "id": "main-benefits",
      "heading": "Why This Activity Helps",
      "content": [
        { "type": "paragraph", "text": "Explain the topic accurately and practically." },
        { "type": "heading", "level": 3, "text": "A simple way to get started" },
        { "type": "list", "ordered": false, "items": ["First helpful idea", "Second helpful idea"] },
        { "type": "image_placeholder", "alt": "A parent and child coloring together at a table" },
        { "type": "quote", "text": "A short useful tip." },
        { "type": "divider" }
      ]
    }
  ],
  "seo": {
    "title": "SEO title for the article",
    "description": "A clear and compelling search description.",
    "focusKeyword": "main keyword",
    "secondaryKeywords": ["related keyword", "question keyword"],
    "canonicalUrl": "",
    "ogTitle": "",
    "ogDescription": "",
    "noIndex": false
  },
  "faqs": [
    {
      "question": "A useful question readers may ask?",
      "answer": "A concise, accurate answer."
    }
  ]
}
```

## Supported section blocks

- `paragraph`: `{ "type": "paragraph", "text": "..." }`
- `heading`: `{ "type": "heading", "level": 2, "text": "..." }` (level 2 or 3)
- `list`: `{ "type": "list", "ordered": false, "items": ["...", "..."] }`
- `quote`: `{ "type": "quote", "text": "..." }`
- `divider`: `{ "type": "divider" }`
- `image_placeholder`: `{ "type": "image_placeholder", "alt": "Describe the image to add manually" }`

All article prose belongs in `sections[].content`. Do not include image URLs, image filenames, featured image fields, OG image fields, or Markdown image links in JSON. The importer validates the article title, section structure, SEO title/description/focus keyword, tags, and FAQ pairs before populating the existing editor fields.
