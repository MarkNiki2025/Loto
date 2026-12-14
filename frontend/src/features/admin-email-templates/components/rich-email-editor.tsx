"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Bold, Italic, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { EmailTemplateView } from "../types/type";

type RichEmailEditorProps = {
  body: EmailTemplateView["body"];
  variables: EmailTemplateView["availableVariables"];
  onChange: (body: EmailTemplateView["body"]) => void;
  labels: {
    bold: string;
    italic: string;
    link: string;
    linkPrompt: string;
    invalidLink: string;
    availableVariables: string;
  };
};

const extensions = [
  StarterKit.configure({
    blockquote: false,
    code: false,
    codeBlock: false,
    heading: false,
    horizontalRule: false,
    link: {
      autolink: false,
      linkOnPaste: false,
      openOnClick: false,
    },
    strike: false,
    underline: false,
  }),
];

export function RichEmailEditor({
  body,
  variables,
  onChange,
  labels,
}: RichEmailEditorProps) {
  const editor = useEditor({
    extensions,
    content: body,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getJSON());
    },
  });

  const addLink = () => {
    if (!editor) return;
    const currentHref = editor.getAttributes("link").href;
    const href = window.prompt(
      labels.linkPrompt,
      typeof currentHref === "string" ? currentHref : "https://",
    );
    if (href === null) return;
    if (!href) {
      editor.chain().focus().unsetLink().run();
      return;
    }

    try {
      const url = new URL(href);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new Error("Unsupported URL protocol");
      }
    } catch {
      toast.error(labels.invalidLink);
      return;
    }

    editor.chain().focus().setLink({ href }).run();
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1 rounded-t-lg border bg-muted/40 p-1">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={labels.bold}
          aria-pressed={editor?.isActive("bold") ?? false}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={labels.italic}
          aria-pressed={editor?.isActive("italic") ?? false}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={labels.link}
          aria-pressed={editor?.isActive("link") ?? false}
          onClick={addLink}
        >
          <LinkIcon aria-hidden />
        </Button>
      </div>
      <div className="min-h-44 rounded-b-lg border border-t-0 px-3 py-2 focus-within:ring-2 focus-within:ring-ring/40">
        <EditorContent
          editor={editor}
          className="text-sm leading-6 [&_.tiptap]:min-h-40 [&_.tiptap]:outline-none [&_.tiptap_a]:text-primary [&_.tiptap_a]:underline [&_.tiptap_p]:mb-3 [&_.tiptap_ul]:list-disc [&_.tiptap_ul]:pl-5 [&_.tiptap_ol]:list-decimal [&_.tiptap_ol]:pl-5"
        />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">
          {labels.availableVariables}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {variables.map((variable) => (
            <Button
              key={variable.name}
              type="button"
              size="xs"
              variant="outline"
              title={variable.example}
              onClick={() =>
                editor
                  ?.chain()
                  .focus()
                  .insertContent(`{{${variable.name}}}`)
                  .run()
              }
            >
              {variable.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
