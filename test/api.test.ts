import { describe, expect, test } from "vite-plus/test";
import { h, joinArrayOfH, parseSelector } from "../src/index.ts";

describe("parseSelector edge cases", () => {
  test("An empty selector falls back to a div with no id or classes", () => {
    expect(parseSelector("")).toStrictEqual({ tag: "div", id: undefined, classNames: [] });
  });

  test("A class-only selector falls back to a div", () => {
    expect(parseSelector(".card.shadow")).toStrictEqual({
      tag: "div",
      id: undefined,
      classNames: ["card", "shadow"],
    });
  });

  test("Classes before the id are kept and the id is removed from them", () => {
    expect(parseSelector("p.lead#intro")).toStrictEqual({
      tag: "p",
      id: "intro",
      classNames: ["lead"],
    });
  });

  test("An id from attributes keeps the selector classes", () => {
    expect(parseSelector("section.wide", { id: "main" })).toStrictEqual({
      tag: "section",
      id: "main",
      classNames: ["wide"],
    });
  });
});

describe("h edge cases", () => {
  test.each(["br", "hr", "input", "meta", "link"])(
    "%s is rendered as a self closing tag",
    (tag) => {
      expect(h(tag, "")).toBe(`<${tag}/>`);
    },
  );

  test("Content passed to a self closing tag is placed after it", () => {
    expect(h("br", "text")).toBe("<br/>text");
  });

  test("An id passed in attributes overrides the selector id", () => {
    expect(h("div#old", "x", { id: "new" })).toBe('<div id="new">x</div>');
  });

  test("Boolean attributes set to false are omitted", () => {
    expect(h("input", "", { disabled: false, required: true, type: "text" })).toBe(
      '<input required type="text"/>',
    );
  });

  test("Custom attributes with a boolean value are rendered without a value", () => {
    expect(h("div", "", { dataActive: true })).toBe("<div data-active></div>");
  });

  test("Numeric attribute and style values are stringified", () => {
    expect(h("td", "1", { colSpan: 2, style: { zIndex: 3 } })).toBe(
      '<td style="z-index: 3" col-span="2">1</td>',
    );
  });

  test("An empty classes object adds no class attribute", () => {
    expect(h("span", "x", { class: { hidden: false } })).toBe("<span>x</span>");
  });

  test("An empty content array renders an empty element", () => {
    expect(h("ul", [])).toBe("<ul></ul>");
  });
});

describe("joinArrayOfH", () => {
  test("Joins with a custom separator", () => {
    expect(joinArrayOfH([h("li", "a"), h("li", "b")], "\n")).toBe("<li>a</li>\n<li>b</li>");
  });

  test("Returns an empty string for an empty array", () => {
    expect(joinArrayOfH([])).toBe("");
  });
});
