import { defineArrayMember, defineField, defineType } from "sanity"

export const post = defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title (Swahili)", type: "string", validation: (r) => r.required().max(70).warning("Over 70 characters gets cut off in Google.") }),
    defineField({ name: "slug", type: "slug", options: { source: "title", maxLength: 80 }, description: "The web address. Keep it short, no accents. Do not change it after publishing.", validation: (r) => r.required() }),
    defineField({
      name: "publishedAt",
      title: "Publish date",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      description: "A future date keeps the post hidden until then.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "excerpt", title: "Summary", type: "text", rows: 3, description: "Shown on cards, in Google and in the newsletter email.", validation: (r) => r.required().min(60).max(200) }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", type: "string", title: "Alt text", description: "Describe the image for people who cannot see it.", validation: (r) => r.required() })],
      validation: (r) => r.required(),
    }),
    defineField({ name: "category", type: "reference", to: [{ type: "category" }] }),
    defineField({
      name: "body",
      type: "array",
      validation: (r) => r.required(),
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Sub-heading", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullets", value: "bullet" },
            { title: "Numbers", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
            ],
            annotations: [{ name: "link", type: "object", title: "Link", fields: [defineField({ name: "href", type: "url", validation: (r) => r.uri({ scheme: ["http", "https"], allowRelative: true }) })] }],
          },
        }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", type: "string", title: "Alt text", validation: (r) => r.required() }),
            defineField({ name: "caption", type: "string" }),
          ],
        }),
      ],
    }),
    defineField({ name: "seoTitle", title: "Google title (optional)", type: "string", description: "Leave empty to use the title." }),
    defineField({ name: "seoDescription", title: "Google description (optional)", type: "text", rows: 2, description: "Leave empty to use the summary. Max 160 characters.", validation: (r) => r.max(160) }),
    defineField({
      name: "sendNewsletter",
      title: "Email this post to subscribers",
      type: "boolean",
      initialValue: false,
      description: "Tick it, then Publish. Each post is emailed once, never twice.",
    }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "coverImage" } },
})
