import { MonacoEditorModule, NgxMonacoEditorConfig } from 'ngx-monaco-editor';

export const monacoConfig: NgxMonacoEditorConfig = {
  onMonacoLoad: () => {
    window.monaco.languages.register({ id: 'sempal' });

    // Register a tokens provider for the language
    window.monaco.languages.setMonarchTokensProvider('sempal', {
      keywords: ['CONTAINS', 'M', 'ADJ'],

      typeKeywords: ['boolean', 'double', 'byte', 'int', 'short', 'char', 'void', 'long', 'float'],

      operators: ['AND', 'OR', 'NOT'],

      // we include these common regular expressions
      symbols: /[=><!~?:&|+\-*\/\^%]+@/,

      // C# style strings
      escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

      tokenizer: {
        root: [
          // identifiers and keywords
          [
            /[A-Za-z_$][\w$]*/,
            {
              cases: {
                '@typeKeywords': 'keyword',
                '@keywords': 'keyword',
                '@default': 'identifier',
              },
            },
          ],
          [/[A-Z][\w\$]*/, 'type.identifier'], // to show class names nicely

          // whitespace
          {
            include: '@whitespace',
          },

          // delimiters and operators
          [/[{}()\[\]]/, '@brackets'],
          [/[<>](?!@symbols)/, '@brackets'],
          [
            /@symbols/,
            {
              cases: {
                '@operators': 'operator',
                '@default': '',
              },
            },
          ],

          // @ annotations.
          // As an example, we emit a debugging log message on these tokens.
          // Note: message are supressed during the first load -- change some lines to see them.
          [
            /@\s*[a-zA-Z_\$][\w\$]*/,
            {
              token: 'annotation',
              log: 'annotation token: $0',
            },
          ],

          // numbers
          [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
          [/0[xX][0-9a-fA-F]+/, 'number.hex'],
          [/\d+/, 'number'],

          // delimiter: after number because of .\d floats
          [/[;,.]/, 'delimiter'],

          // strings
          [/"([^"\\]|\\.)*$/, 'string.invalid'], // non-teminated string
          [
            /"/,
            {
              token: 'string.quote',
              bracket: '@open',
              next: '@string',
            },
          ],

          // characters
          [/'[^\\']'/, 'string'],
          [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
          [/'/, 'string.invalid'],
        ],

        comment: [
          [/[^\/*]+/, 'comment'],
          [/\/\*/, 'comment', '@push'], // nested comment
          [/\\*/, 'comment', '@pop'],
          [/[\/*]/, 'comment'],
        ],

        string: [
          [/[^\\"]+/, 'string'],
          [/@escapes/, 'string.escape'],
          [/\\./, 'string.escape.invalid'],
          [
            /"/,
            {
              token: 'string.quote',
              bracket: '@close',
              next: '@pop',
            },
          ],
        ],

        whitespace: [
          [/[ \t\r\n]+/, 'white'],
          [/\/\*/, 'comment', '@comment'],
          [/\/\/.*$/, 'comment'],
        ],
      },
    } as any);

    // Define a new theme that contains only rules that match this language

    // Register a completion item provider for the new language
    window.monaco.languages.registerCompletionItemProvider('sempal', {
      provideCompletionItems: () => {
        const suggestions = [
          {
            label: 'AND',
            kind: monaco.languages.CompletionItemKind.Text,
            insertText: 'AND',
          },
          {
            label: 'OR',
            kind: monaco.languages.CompletionItemKind.Text,
            insertText: 'OR',
          },
          {
            label: 'NOT',
            kind: monaco.languages.CompletionItemKind.Text,
            insertText: 'NOT',
          },
          {
            label: 'CONTAINS',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'CONTAINS["${1:string}", ${2:percent}]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
          {
            label: 'TAG',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'TAG["${1:tag name}"]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
          {
            label: 'ADJ',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'ADJ["${1:noun}"]= ${2:adjective}]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
          {
            label: 'M',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'M["(${1:word1})"]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
        ];
        return {
          suggestions,
        } as monaco.languages.CompletionList;
      },
    });
  },
};
