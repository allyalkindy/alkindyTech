import { defineField, defineType } from "sanity"

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  fields: [defineField({ name: "title", type: "string", validation: (r) => r.required() })],
})
