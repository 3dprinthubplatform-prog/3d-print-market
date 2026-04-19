import { useRef, useCallback, useEffect } from 'react';
import {
  Bold,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Link as LinkIcon,
  AlignLeft,
  Quote,
  Minus,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
}

interface ToolbarAction {
  icon: React.ReactNode;
  title: string;
  action: () => void;
  separator?: boolean;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Введіть текст...',
  minHeight = 320,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternalChange = useRef(false);

  useEffect(() => {
    if (!editorRef.current) return;
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    isInternalChange.current = true;
    onChange(editorRef.current.innerHTML);
  }, [onChange]);

  const execCommand = useCallback((command: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, val);
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const insertHeading = useCallback((tag: 'h2' | 'h3') => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const el = document.createElement(tag);
    el.textContent = sel.toString() || 'Заголовок';
    range.deleteContents();
    range.insertNode(el);
    range.setStartAfter(el);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const insertLink = useCallback(() => {
    const url = prompt('Введіть URL посилання:');
    if (url) execCommand('createLink', url);
  }, [execCommand]);

  const insertHR = useCallback(() => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const hr = document.createElement('hr');
    hr.style.borderColor = 'rgba(56,189,248,0.2)';
    hr.style.margin = '1.5rem 0';
    range.collapse(false);
    range.insertNode(hr);
    const p = document.createElement('p');
    p.innerHTML = '&nbsp;';
    hr.after(p);
    range.setStartAfter(p);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const tools: ToolbarAction[] = [
    {
      icon: <Bold className="w-3.5 h-3.5" />,
      title: 'Жирний (Ctrl+B)',
      action: () => execCommand('bold'),
    },
    {
      icon: <Heading1 className="w-3.5 h-3.5" />,
      title: 'Заголовок H2',
      action: () => insertHeading('h2'),
      separator: true,
    },
    {
      icon: <Heading2 className="w-3.5 h-3.5" />,
      title: 'Заголовок H3',
      action: () => insertHeading('h3'),
    },
    {
      icon: <AlignLeft className="w-3.5 h-3.5" />,
      title: 'Абзац',
      action: () => execCommand('formatBlock', 'p'),
      separator: true,
    },
    {
      icon: <Quote className="w-3.5 h-3.5" />,
      title: 'Цитата',
      action: () => execCommand('formatBlock', 'blockquote'),
    },
    {
      icon: <List className="w-3.5 h-3.5" />,
      title: 'Маркований список',
      action: () => execCommand('insertUnorderedList'),
      separator: true,
    },
    {
      icon: <ListOrdered className="w-3.5 h-3.5" />,
      title: 'Нумерований список',
      action: () => execCommand('insertOrderedList'),
    },
    {
      icon: <LinkIcon className="w-3.5 h-3.5" />,
      title: 'Посилання',
      action: insertLink,
      separator: true,
    },
    {
      icon: <Minus className="w-3.5 h-3.5" />,
      title: 'Горизонтальна лінія',
      action: insertHR,
    },
  ];

  return (
    <div className="rounded-xl overflow-hidden border border-white/10 focus-within:border-sky-500/50 transition-all">
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-white/3 border-b border-white/8">
        {tools.map((tool, i) => (
          <div key={i} className="flex items-center">
            {tool.separator && <div className="w-px h-5 bg-white/10 mx-1" />}
            <button
              type="button"
              title={tool.title}
              onMouseDown={(e) => {
                e.preventDefault();
                tool.action();
              }}
              className="p-1.5 text-slate-400 hover:text-sky-300 hover:bg-sky-500/10 rounded-lg transition-all"
            >
              {tool.icon}
            </button>
          </div>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        data-placeholder={placeholder}
        style={{ minHeight }}
        className="
          w-full px-4 py-4 text-sm text-slate-300 bg-white/3 outline-none
          prose-admin
          [&_h2]:text-white [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-5 [&_h2]:mb-2
          [&_h3]:text-white [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1
          [&_p]:text-slate-300 [&_p]:mb-3 [&_p]:leading-relaxed
          [&_strong]:text-white [&_strong]:font-bold
          [&_blockquote]:border-l-2 [&_blockquote]:border-sky-500/50 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-400 [&_blockquote]:my-3
          [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ul]:mb-3
          [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_ol]:mb-3
          [&_li]:text-slate-300
          [&_a]:text-sky-400 [&_a]:underline [&_a]:underline-offset-2
          [&_hr]:border-sky-500/20 [&_hr]:my-5
          empty:before:content-[attr(data-placeholder)] empty:before:text-slate-600
        "
      />
    </div>
  );
}
