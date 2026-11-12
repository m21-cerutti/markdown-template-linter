
import * as antlr from "antlr4ng";
import { Token } from "antlr4ng";


export class MdTemplateLexer extends antlr.Lexer {
    public static readonly NL = 1;
    public static readonly LBRACK = 2;
    public static readonly RBRACK = 3;
    public static readonly COLON = 4;
    public static readonly DASH = 5;
    public static readonly DOT = 6;
    public static readonly WS = 7;
    public static readonly OTHER = 8;
    public static readonly NUMBER = 9;
    public static readonly ALNUM = 10;
    public static readonly H_OPEN = 11;
    public static readonly FENCE_OPEN = 12;
    public static readonly FENCE_NL = 13;
    public static readonly FENCE_LINE = 14;
    public static readonly FENCE_CLOSE = 15;
    public static readonly BODY_TABLE_ROW = 16;
    public static readonly BODY_LIST_ITEM = 17;
    public static readonly BODY_HTML_COMMENT = 18;
    public static readonly BODY_BLANK = 19;
    public static readonly BODY_TEXT_START = 20;
    public static readonly BODY_TEXT_REST = 21;
    public static readonly FM_QUOTED = 22;
    public static readonly FM_PLAIN_TEXT = 23;
    public static readonly FM_FLOW_OPEN = 24;
    public static readonly FM_FLOW_CLOSE = 25;
    public static readonly FM_COMMENT_HASH = 26;
    public static readonly QUOTED = 27;
    public static readonly QUOTED_END = 28;
    public static readonly BODY_BREAK = 29;
    public static readonly FM_OPEN = 30;
    public static readonly FM_CLOSE = 31;
    public static readonly FM_BLANK = 32;
    public static readonly FM_LINE_HASH = 33;
    public static readonly FM_KEY = 34;
    public static readonly FM_KEY_BARE = 35;
    public static readonly FM_LINE_START = 36;
    public static readonly FM_TEXT_REST = 37;
    public static readonly PATTERN_OPEN = 38;
    public static readonly HTML_COMMENT = 39;
    public static readonly DATE_PLACEHOLDER = 40;
    public static readonly RULE = 41;
    public static readonly ISO = 42;
    public static readonly URL = 43;
    public static readonly LIEN = 44;
    public static readonly PATH = 45;
    public static readonly ALIAS_MARK = 46;
    public static readonly WORD = 47;
    public static readonly UWORD = 48;
    public static readonly SNAKE_CASE_CS = 49;
    public static readonly KEBAB_CASE_CS = 50;
    public static readonly CAMEL_CASE = 51;
    public static readonly PASCAL_CASE = 52;
    public static readonly FILENAME_CS = 53;
    public static readonly CASE_CS = 54;
    public static readonly PRESENCE = 55;
    public static readonly FORMAT = 56;
    public static readonly VALUE = 57;
    public static readonly COUNT = 58;
    public static readonly RANGE = 59;
    public static readonly ORDER = 60;
    public static readonly IO = 61;
    public static readonly CONTENT = 62;
    public static readonly PATTERN = 63;
    public static readonly REPEAT_RULES = 64;
    public static readonly UNIQUE_HEADINGS_NAMES = 65;
    public static readonly FRONTMATTER = 66;
    public static readonly TOC = 67;
    public static readonly NUMBERING = 68;
    public static readonly COMPARE_NUMBERING = 69;
    public static readonly REQUIRED = 70;
    public static readonly OPTIONAL = 71;
    public static readonly TEMPLATE_ONLY = 72;
    public static readonly ELEMENTS = 73;
    public static readonly SNAKE_CASE = 74;
    public static readonly KEBAB_CASE = 75;
    public static readonly FILENAME = 76;
    public static readonly SEMVER = 77;
    public static readonly DATE = 78;
    public static readonly MIN = 79;
    public static readonly MAX = 80;
    public static readonly ASCENDING = 81;
    public static readonly EXISTS = 82;
    public static readonly NON_EMPTY = 83;
    public static readonly TABLE = 84;
    public static readonly LIST = 85;
    public static readonly MIN_LINES = 86;
    public static readonly MAX_LINES = 87;
    public static readonly SUBHEADINGS = 88;
    public static readonly DISALLOW = 89;
    public static readonly NO_EXTRA = 90;
    public static readonly SAME_LEVEL = 91;
    public static readonly DESCENDING = 92;
    public static readonly FIRST = 93;
    public static readonly NUMBER_WORD = 94;
    public static readonly DEPTH = 95;
    public static readonly FROM = 96;
    public static readonly OMIT = 97;
    public static readonly DECIMAL = 98;
    public static readonly DOT_WORD = 99;
    public static readonly NODOT = 100;
    public static readonly CONDITIONAL_ARG = 101;
    public static readonly CONSTANT_ARG = 102;
    public static readonly SCHEME_ARG = 103;
    public static readonly PATTERN_QUOTE = 104;
    public static readonly FREE_TEXT = 105;
    public static readonly SCHEME_TEXT = 106;
    public static readonly PAT_LBRACE2 = 107;
    public static readonly PAT_RBRACE2 = 108;
    public static readonly PAT_PLACEHOLDER = 109;
    public static readonly PAT_LBRACE = 110;
    public static readonly PAT_RBRACE = 111;
    public static readonly PAT_ESCAPE = 112;
    public static readonly PAT_TEXT = 113;
    public static readonly PAT_END = 114;
    public static readonly PAT_STRAY = 115;
    public static readonly SCAN_OPEN = 116;
    public static readonly SCAN_CLOSE = 117;
    public static readonly SCAN_TICKS = 118;
    public static readonly SCAN_TEXT = 119;
    public static readonly SCAN_CHAR = 120;
    public static readonly DIR_KEYWORD = 121;
    public static readonly DIR_DISABLE = 122;
    public static readonly DIR_DISABLE_LINE = 123;
    public static readonly DIR_DISABLE_NEXT_LINE = 124;
    public static readonly DIR_DISABLE_FILE = 125;
    public static readonly DIR_BEGIN = 126;
    public static readonly DIR_END = 127;
    public static readonly DIR_REASON = 128;
    public static readonly DIR_COMMA = 129;
    public static readonly DIR_WORD = 130;
    public static readonly LIST_BLANK = 131;
    public static readonly LIST_BREAK = 132;
    public static readonly LIST_QUOTE = 133;
    public static readonly LIST_COMMENT = 134;
    public static readonly LIST_INDENT = 135;
    public static readonly LIST_BULLET = 136;
    public static readonly LIST_ORDINAL = 137;
    public static readonly LIST_SPACE = 138;
    public static readonly LIST_TEXT = 139;
    public static readonly LINK_TASK = 140;
    public static readonly LINK_TASK_LAST = 141;
    public static readonly LINK_ESCAPE = 142;
    public static readonly LINK_BACKSLASH = 143;
    public static readonly LINK_TICKS = 144;
    public static readonly LINK_IMAGE = 145;
    public static readonly LINK_HTML_A = 146;
    public static readonly LINK_LBRACK = 147;
    public static readonly LINK_RBRACK = 148;
    public static readonly LINK_LPAREN = 149;
    public static readonly LINK_RPAREN = 150;
    public static readonly LINK_ANGLE = 151;
    public static readonly LINK_GT = 152;
    public static readonly LINK_BANG = 153;
    public static readonly LINK_WS = 154;
    public static readonly LINK_TEXT = 155;
    public static readonly FB_NL = 156;
    public static readonly T_LBRACK = 157;
    public static readonly T_RBRACK = 158;
    public static readonly T_COLON = 159;
    public static readonly T_DASH = 160;
    public static readonly Q_STRAY = 161;
    public static readonly Q_CLOSE = 162;
    public static readonly S_DOT = 163;
    public static readonly FM = 1;
    public static readonly FM_TEXT = 2;
    public static readonly FM_VALUE = 3;
    public static readonly FM_PLAIN = 4;
    public static readonly FM_FLOW = 5;
    public static readonly BODY = 6;
    public static readonly BODY_TEXT = 7;
    public static readonly FENCE_BACKTICK = 8;
    public static readonly FENCE_TILDE = 9;
    public static readonly TAG_TEXT = 10;
    public static readonly TAG_QUOTED = 11;
    public static readonly TAG_STRICT = 12;
    public static readonly TAG_FREE = 13;
    public static readonly TAG_SCHEME = 14;
    public static readonly TAG_PATTERN = 15;
    public static readonly DIRECTIVE_SCAN = 16;
    public static readonly DIRECTIVE = 17;
    public static readonly LIST_LINE = 18;
    public static readonly LIST_MARKER = 19;
    public static readonly LIST_GAP = 20;
    public static readonly LIST_REST = 21;
    public static readonly LIST_LINK = 22;

    public static readonly channelNames = [
        "DEFAULT_TOKEN_CHANNEL", "HIDDEN"
    ];

    public static readonly literalNames = [
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, "'rule'", "'iso'", 
        "'url'", "'lien'", "'path'", null, null, null, null, null, null, 
        null, null, null, "'presence'", "'format'", "'value'", "'count'", 
        "'range'", "'order'", "'io'", "'content'", "'pattern'", "'repeat-rules'", 
        "'unique-headings-names'", "'frontmatter'", "'toc'", "'numbering'", 
        "'compare-numbering'", "'required'", "'optional'", "'template-only'", 
        "'elements'", "'snake_case'", "'kebab-case'", "'filename'", "'semver'", 
        "'date'", "'min'", "'max'", "'ascending'", "'exists'", "'non-empty'", 
        "'table'", "'list'", "'min-lines'", "'max-lines'", "'subheadings'", 
        "'disallow'", "'no-extra'", "'same-level'", "'descending'", "'first'", 
        "'number'", "'depth'", "'from'", "'omit'", "'decimal'", "'dot'", 
        "'nodot'", "'conditional:'", "'constant:'", "'scheme:'", null, null, 
        null, "'{{'", "'}}'", null, "'{'", "'}'", null, null, null, null, 
        "'<!--'", "'-->'", null, null, null, "'md-template-lint'", "'disable'", 
        "'disable-line'", "'disable-next-line'", "'disable-file'", "'begin'", 
        "'end'", null, "','", null, null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, "'!['", "'<a'", 
        null, null, "'('", "')'", "'<'", "'>'", "'!'", null, null, null, 
        null, null, null, null, null, null, "'.'"
    ];

    public static readonly symbolicNames = [
        null, "NL", "LBRACK", "RBRACK", "COLON", "DASH", "DOT", "WS", "OTHER", 
        "NUMBER", "ALNUM", "H_OPEN", "FENCE_OPEN", "FENCE_NL", "FENCE_LINE", 
        "FENCE_CLOSE", "BODY_TABLE_ROW", "BODY_LIST_ITEM", "BODY_HTML_COMMENT", 
        "BODY_BLANK", "BODY_TEXT_START", "BODY_TEXT_REST", "FM_QUOTED", 
        "FM_PLAIN_TEXT", "FM_FLOW_OPEN", "FM_FLOW_CLOSE", "FM_COMMENT_HASH", 
        "QUOTED", "QUOTED_END", "BODY_BREAK", "FM_OPEN", "FM_CLOSE", "FM_BLANK", 
        "FM_LINE_HASH", "FM_KEY", "FM_KEY_BARE", "FM_LINE_START", "FM_TEXT_REST", 
        "PATTERN_OPEN", "HTML_COMMENT", "DATE_PLACEHOLDER", "RULE", "ISO", 
        "URL", "LIEN", "PATH", "ALIAS_MARK", "WORD", "UWORD", "SNAKE_CASE_CS", 
        "KEBAB_CASE_CS", "CAMEL_CASE", "PASCAL_CASE", "FILENAME_CS", "CASE_CS", 
        "PRESENCE", "FORMAT", "VALUE", "COUNT", "RANGE", "ORDER", "IO", 
        "CONTENT", "PATTERN", "REPEAT_RULES", "UNIQUE_HEADINGS_NAMES", "FRONTMATTER", 
        "TOC", "NUMBERING", "COMPARE_NUMBERING", "REQUIRED", "OPTIONAL", 
        "TEMPLATE_ONLY", "ELEMENTS", "SNAKE_CASE", "KEBAB_CASE", "FILENAME", 
        "SEMVER", "DATE", "MIN", "MAX", "ASCENDING", "EXISTS", "NON_EMPTY", 
        "TABLE", "LIST", "MIN_LINES", "MAX_LINES", "SUBHEADINGS", "DISALLOW", 
        "NO_EXTRA", "SAME_LEVEL", "DESCENDING", "FIRST", "NUMBER_WORD", 
        "DEPTH", "FROM", "OMIT", "DECIMAL", "DOT_WORD", "NODOT", "CONDITIONAL_ARG", 
        "CONSTANT_ARG", "SCHEME_ARG", "PATTERN_QUOTE", "FREE_TEXT", "SCHEME_TEXT", 
        "PAT_LBRACE2", "PAT_RBRACE2", "PAT_PLACEHOLDER", "PAT_LBRACE", "PAT_RBRACE", 
        "PAT_ESCAPE", "PAT_TEXT", "PAT_END", "PAT_STRAY", "SCAN_OPEN", "SCAN_CLOSE", 
        "SCAN_TICKS", "SCAN_TEXT", "SCAN_CHAR", "DIR_KEYWORD", "DIR_DISABLE", 
        "DIR_DISABLE_LINE", "DIR_DISABLE_NEXT_LINE", "DIR_DISABLE_FILE", 
        "DIR_BEGIN", "DIR_END", "DIR_REASON", "DIR_COMMA", "DIR_WORD", "LIST_BLANK", 
        "LIST_BREAK", "LIST_QUOTE", "LIST_COMMENT", "LIST_INDENT", "LIST_BULLET", 
        "LIST_ORDINAL", "LIST_SPACE", "LIST_TEXT", "LINK_TASK", "LINK_TASK_LAST", 
        "LINK_ESCAPE", "LINK_BACKSLASH", "LINK_TICKS", "LINK_IMAGE", "LINK_HTML_A", 
        "LINK_LBRACK", "LINK_RBRACK", "LINK_LPAREN", "LINK_RPAREN", "LINK_ANGLE", 
        "LINK_GT", "LINK_BANG", "LINK_WS", "LINK_TEXT", "FB_NL", "T_LBRACK", 
        "T_RBRACK", "T_COLON", "T_DASH", "Q_STRAY", "Q_CLOSE", "S_DOT"
    ];

    public static readonly modeNames = [
        "DEFAULT_MODE", "FM", "FM_TEXT", "FM_VALUE", "FM_PLAIN", "FM_FLOW", 
        "BODY", "BODY_TEXT", "FENCE_BACKTICK", "FENCE_TILDE", "TAG_TEXT", 
        "TAG_QUOTED", "TAG_STRICT", "TAG_FREE", "TAG_SCHEME", "TAG_PATTERN", 
        "DIRECTIVE_SCAN", "DIRECTIVE", "LIST_LINE", "LIST_MARKER", "LIST_GAP", 
        "LIST_REST", "LIST_LINK",
    ];

    public static readonly ruleNames = [
        "F_INDENT", "F_HEADING", "F_FENCE_BT", "F_FENCE_TL", "F_TABLE", 
        "F_LIST", "F_DIGIT9", "F_COL3", "F_BREAK", "F_HTML", "F_BLANK", 
        "F_DQ", "F_SQ", "F_KEY", "F_WORD_CHAR", "FM_OPEN", "DS_HEADING", 
        "DS_FENCE_BT", "DS_FENCE_TL", "DS_TABLE", "DS_BREAK", "DS_LIST", 
        "DS_HTML", "DS_BLANK", "DS_CHAR", "FM_CLOSE", "FM_BLANK", "FM_LINE_HASH", 
        "FM_KEY", "FM_KEY_BARE", "FM_LINE_START", "FM_TEXT_REST", "FT_NL", 
        "FV_QUOTED", "FV_FLOW_OPEN", "FV_COMMENT", "FV_NL", "FV_CHAR", "FP_COMMENT", 
        "FP_WS", "FP_TEXT", "FP_NL", "FF_QUOTED", "FF_OPEN", "FF_CLOSE", 
        "FF_TEXT", "FF_QUOTE", "FF_NL", "B_HEADING", "B_FENCE_BT", "B_FENCE_TL", 
        "B_TABLE", "B_BREAK", "B_LIST", "B_HTML", "B_BLANK", "B_CHAR", "BT_REST", 
        "BT_NL", "FB_CLOSE", "FB_NL", "FB_LINE", "FT_CLOSE", "FTL_NL", "FTL_LINE", 
        "T_NL", "PATTERN_OPEN", "T_LBRACK", "T_RBRACK", "T_COLON", "T_DASH", 
        "HTML_COMMENT", "DATE_PLACEHOLDER", "RULE", "ISO", "URL", "LIEN", 
        "PATH", "ALIAS_MARK", "T_NUMBER", "T_ALNUM", "WORD", "UWORD", "T_WS", 
        "T_OTHER", "Q_TEXT", "Q_STRAY", "Q_CLOSE", "Q_NL", "S_LBRACK", "S_RBRACK", 
        "S_COLON", "S_DASH", "S_DOT", "SNAKE_CASE_CS", "KEBAB_CASE_CS", 
        "CAMEL_CASE", "PASCAL_CASE", "FILENAME_CS", "CASE_CS", "PRESENCE", 
        "FORMAT", "VALUE", "COUNT", "RANGE", "ORDER", "IO", "CONTENT", "PATTERN", 
        "REPEAT_RULES", "UNIQUE_HEADINGS_NAMES", "FRONTMATTER", "TOC", "NUMBERING", 
        "COMPARE_NUMBERING", "REQUIRED", "OPTIONAL", "TEMPLATE_ONLY", "ELEMENTS", 
        "SNAKE_CASE", "KEBAB_CASE", "FILENAME", "SEMVER", "DATE", "MIN", 
        "MAX", "ASCENDING", "EXISTS", "NON_EMPTY", "TABLE", "LIST", "MIN_LINES", 
        "MAX_LINES", "SUBHEADINGS", "DISALLOW", "NO_EXTRA", "SAME_LEVEL", 
        "DESCENDING", "FIRST", "NUMBER_WORD", "DEPTH", "FROM", "OMIT", "DECIMAL", 
        "DOT_WORD", "NODOT", "CONDITIONAL_ARG", "CONSTANT_ARG", "SCHEME_ARG", 
        "PATTERN_QUOTE", "S_NUMBER", "S_WORD", "S_WS", "S_OTHER", "FREE_TEXT", 
        "FREE_END", "SCHEME_TEXT", "SCHEME_END", "SCHEME_OTHER", "PAT_LBRACE2", 
        "PAT_RBRACE2", "PAT_PLACEHOLDER", "PAT_LBRACE", "PAT_RBRACE", "PAT_ESCAPE", 
        "PAT_TEXT", "PAT_END", "PAT_STRAY", "SCAN_OPEN", "SCAN_CLOSE", "SCAN_TICKS", 
        "SCAN_NL", "SCAN_TEXT", "SCAN_CHAR", "DIR_KEYWORD", "DIR_DISABLE", 
        "DIR_DISABLE_LINE", "DIR_DISABLE_NEXT_LINE", "DIR_DISABLE_FILE", 
        "DIR_BEGIN", "DIR_END", "DIR_REASON", "DIR_COMMA", "DIR_WS", "DIR_WORD", 
        "LIST_BLANK", "LIST_BREAK", "LIST_QUOTE", "LIST_COMMENT", "LIST_INDENT", 
        "LL_BULLET", "LL_ORDINAL", "LL_CHAR", "LIST_BULLET", "LIST_ORDINAL", 
        "LM_NL", "LM_CHAR", "LIST_SPACE", "LG_NL", "LG_CHAR", "LIST_TEXT", 
        "LR_NL", "LINK_TASK", "LINK_TASK_LAST", "LINK_ESCAPE", "LINK_BACKSLASH", 
        "LINK_TICKS", "LINK_IMAGE", "LINK_HTML_A", "LINK_LBRACK", "LINK_RBRACK", 
        "LINK_LPAREN", "LINK_RPAREN", "LINK_ANGLE", "LINK_GT", "LINK_BANG", 
        "LINK_WS", "LINK_TEXT", "LINK_NL",
    ];


        /** Marker length of the open fence (number of backticks or tildes). */
        private fenceLength = 0;

        /** Length of the backtick or tilde run that starts after the indentation. */
        private static markerLength(text: string): number {
            let index = 0;
            while (text.charAt(index) === " " || text.charAt(index) === "\t") {
                index += 1;
            }
            const marker = text.charAt(index);
            let length = 0;
            while (text.charAt(index + length) === marker) {
                length += 1;
            }
            return length;
        }

        private openFence(): void {
            this.fenceLength = MdTemplateLexer.markerLength(this.text);
        }

        private closesFence(): boolean {
            return MdTemplateLexer.markerLength(this.text) >= this.fenceLength;
        }


    public constructor(input: antlr.CharStream) {
        super(input);
        this.interpreter = new antlr.LexerATNSimulator(this, MdTemplateLexer._ATN, MdTemplateLexer.decisionsToDFA, new antlr.PredictionContextCache());
    }

    public get grammarFileName(): string { return "MdTemplateLexer.g4"; }

    public get literalNames(): (string | null)[] { return MdTemplateLexer.literalNames; }
    public get symbolicNames(): (string | null)[] { return MdTemplateLexer.symbolicNames; }
    public get ruleNames(): string[] { return MdTemplateLexer.ruleNames; }

    public get serializedATN(): number[] { return MdTemplateLexer._serializedATN; }

    public get channelNames(): string[] { return MdTemplateLexer.channelNames; }

    public get modeNames(): string[] { return MdTemplateLexer.modeNames; }

    public override action(localContext: antlr.ParserRuleContext | null, ruleIndex: number, actionIndex: number): void {
        switch (ruleIndex) {
        case 17:
            this.DS_FENCE_BT_action(localContext, actionIndex);
            break;
        case 18:
            this.DS_FENCE_TL_action(localContext, actionIndex);
            break;
        case 49:
            this.B_FENCE_BT_action(localContext, actionIndex);
            break;
        case 50:
            this.B_FENCE_TL_action(localContext, actionIndex);
            break;
        }
    }
    private DS_FENCE_BT_action(localContext: antlr.ParserRuleContext | null, actionIndex: number): void {
        switch (actionIndex) {
        case 0:
             this.openFence(); 
            break;
        }
    }
    private DS_FENCE_TL_action(localContext: antlr.ParserRuleContext | null, actionIndex: number): void {
        switch (actionIndex) {
        case 1:
             this.openFence(); 
            break;
        }
    }
    private B_FENCE_BT_action(localContext: antlr.ParserRuleContext | null, actionIndex: number): void {
        switch (actionIndex) {
        case 2:
             this.openFence(); 
            break;
        }
    }
    private B_FENCE_TL_action(localContext: antlr.ParserRuleContext | null, actionIndex: number): void {
        switch (actionIndex) {
        case 3:
             this.openFence(); 
            break;
        }
    }
    public override sempred(localContext: antlr.ParserRuleContext | null, ruleIndex: number, predIndex: number): boolean {
        switch (ruleIndex) {
        case 59:
            return this.FB_CLOSE_sempred(localContext, predIndex);
        case 62:
            return this.FT_CLOSE_sempred(localContext, predIndex);
        }
        return true;
    }
    private FB_CLOSE_sempred(localContext: antlr.ParserRuleContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 0:
            return  this.closesFence() ;
        }
        return true;
    }
    private FT_CLOSE_sempred(localContext: antlr.ParserRuleContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 1:
            return  this.closesFence() ;
        }
        return true;
    }

    public static readonly _serializedATN: number[] = [
        4,0,163,2141,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,
        -1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,2,
        0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,7,6,2,7,7,7,2,
        8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,13,2,14,7,14,
        2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,20,7,20,2,21,
        7,21,2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,26,2,27,7,27,
        2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,33,7,33,2,34,
        7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,39,2,40,7,40,
        2,41,7,41,2,42,7,42,2,43,7,43,2,44,7,44,2,45,7,45,2,46,7,46,2,47,
        7,47,2,48,7,48,2,49,7,49,2,50,7,50,2,51,7,51,2,52,7,52,2,53,7,53,
        2,54,7,54,2,55,7,55,2,56,7,56,2,57,7,57,2,58,7,58,2,59,7,59,2,60,
        7,60,2,61,7,61,2,62,7,62,2,63,7,63,2,64,7,64,2,65,7,65,2,66,7,66,
        2,67,7,67,2,68,7,68,2,69,7,69,2,70,7,70,2,71,7,71,2,72,7,72,2,73,
        7,73,2,74,7,74,2,75,7,75,2,76,7,76,2,77,7,77,2,78,7,78,2,79,7,79,
        2,80,7,80,2,81,7,81,2,82,7,82,2,83,7,83,2,84,7,84,2,85,7,85,2,86,
        7,86,2,87,7,87,2,88,7,88,2,89,7,89,2,90,7,90,2,91,7,91,2,92,7,92,
        2,93,7,93,2,94,7,94,2,95,7,95,2,96,7,96,2,97,7,97,2,98,7,98,2,99,
        7,99,2,100,7,100,2,101,7,101,2,102,7,102,2,103,7,103,2,104,7,104,
        2,105,7,105,2,106,7,106,2,107,7,107,2,108,7,108,2,109,7,109,2,110,
        7,110,2,111,7,111,2,112,7,112,2,113,7,113,2,114,7,114,2,115,7,115,
        2,116,7,116,2,117,7,117,2,118,7,118,2,119,7,119,2,120,7,120,2,121,
        7,121,2,122,7,122,2,123,7,123,2,124,7,124,2,125,7,125,2,126,7,126,
        2,127,7,127,2,128,7,128,2,129,7,129,2,130,7,130,2,131,7,131,2,132,
        7,132,2,133,7,133,2,134,7,134,2,135,7,135,2,136,7,136,2,137,7,137,
        2,138,7,138,2,139,7,139,2,140,7,140,2,141,7,141,2,142,7,142,2,143,
        7,143,2,144,7,144,2,145,7,145,2,146,7,146,2,147,7,147,2,148,7,148,
        2,149,7,149,2,150,7,150,2,151,7,151,2,152,7,152,2,153,7,153,2,154,
        7,154,2,155,7,155,2,156,7,156,2,157,7,157,2,158,7,158,2,159,7,159,
        2,160,7,160,2,161,7,161,2,162,7,162,2,163,7,163,2,164,7,164,2,165,
        7,165,2,166,7,166,2,167,7,167,2,168,7,168,2,169,7,169,2,170,7,170,
        2,171,7,171,2,172,7,172,2,173,7,173,2,174,7,174,2,175,7,175,2,176,
        7,176,2,177,7,177,2,178,7,178,2,179,7,179,2,180,7,180,2,181,7,181,
        2,182,7,182,2,183,7,183,2,184,7,184,2,185,7,185,2,186,7,186,2,187,
        7,187,2,188,7,188,2,189,7,189,2,190,7,190,2,191,7,191,2,192,7,192,
        2,193,7,193,2,194,7,194,2,195,7,195,2,196,7,196,2,197,7,197,2,198,
        7,198,2,199,7,199,2,200,7,200,2,201,7,201,2,202,7,202,2,203,7,203,
        2,204,7,204,2,205,7,205,2,206,7,206,2,207,7,207,2,208,7,208,2,209,
        7,209,2,210,7,210,2,211,7,211,2,212,7,212,2,213,7,213,2,214,7,214,
        2,215,7,215,2,216,7,216,2,217,7,217,2,218,7,218,1,0,1,0,1,0,3,0,
        465,8,0,3,0,467,8,0,3,0,469,8,0,1,1,1,1,3,1,473,8,1,1,1,3,1,476,
        8,1,1,1,3,1,479,8,1,1,1,3,1,482,8,1,1,1,3,1,485,8,1,1,1,4,1,488,
        8,1,11,1,12,1,489,1,2,1,2,1,2,1,2,1,2,1,2,5,2,498,8,2,10,2,12,2,
        501,9,2,1,2,5,2,504,8,2,10,2,12,2,507,9,2,1,3,1,3,1,3,1,3,1,3,1,
        3,5,3,515,8,3,10,3,12,3,518,9,3,1,3,5,3,521,8,3,10,3,12,3,524,9,
        3,1,4,5,4,527,8,4,10,4,12,4,530,9,4,1,4,1,4,5,4,534,8,4,10,4,12,
        4,537,9,4,1,4,1,4,5,4,541,8,4,10,4,12,4,544,9,4,1,4,1,4,1,5,5,5,
        549,8,5,10,5,12,5,552,9,5,1,5,1,5,1,5,1,5,3,5,558,8,5,1,5,4,5,561,
        8,5,11,5,12,5,562,1,5,5,5,566,8,5,10,5,12,5,569,9,5,1,5,1,5,1,6,
        1,6,3,6,575,8,6,1,6,3,6,578,8,6,1,6,3,6,581,8,6,1,6,3,6,584,8,6,
        1,6,3,6,587,8,6,1,6,3,6,590,8,6,1,6,3,6,593,8,6,1,6,3,6,596,8,6,
        1,7,1,7,1,7,3,7,601,8,7,3,7,603,8,7,3,7,605,8,7,1,8,1,8,1,8,5,8,
        610,8,8,10,8,12,8,613,9,8,1,8,1,8,5,8,617,8,8,10,8,12,8,620,9,8,
        1,8,4,8,623,8,8,11,8,12,8,624,1,8,1,8,5,8,629,8,8,10,8,12,8,632,
        9,8,1,8,1,8,5,8,636,8,8,10,8,12,8,639,9,8,1,8,4,8,642,8,8,11,8,12,
        8,643,1,8,1,8,5,8,648,8,8,10,8,12,8,651,9,8,1,8,1,8,5,8,655,8,8,
        10,8,12,8,658,9,8,1,8,4,8,661,8,8,11,8,12,8,662,3,8,665,8,8,1,8,
        5,8,668,8,8,10,8,12,8,671,9,8,1,8,1,8,1,9,5,9,676,8,9,10,9,12,9,
        679,9,9,1,9,1,9,1,9,1,9,1,9,1,9,5,9,687,8,9,10,9,12,9,690,9,9,1,
        9,1,9,1,9,1,9,1,9,5,9,697,8,9,10,9,12,9,700,9,9,1,9,1,9,1,10,5,10,
        705,8,10,10,10,12,10,708,9,10,1,10,1,10,1,11,1,11,1,11,1,11,5,11,
        716,8,11,10,11,12,11,719,9,11,1,11,1,11,1,12,1,12,1,12,1,12,5,12,
        727,8,12,10,12,12,12,730,9,12,1,12,1,12,1,13,1,13,1,13,1,13,1,13,
        1,13,5,13,740,8,13,10,13,12,13,743,9,13,3,13,745,8,13,1,14,1,14,
        1,15,1,15,1,15,1,15,1,15,5,15,754,8,15,10,15,12,15,757,9,15,1,15,
        1,15,1,15,1,15,1,16,1,16,1,16,1,16,1,16,1,16,1,17,1,17,1,17,1,17,
        1,17,1,17,1,18,1,18,1,18,1,18,1,18,1,18,1,19,1,19,1,19,1,19,1,19,
        1,20,1,20,1,20,1,20,1,20,1,21,1,21,1,21,1,21,1,21,1,22,1,22,1,22,
        1,22,1,22,1,23,1,23,1,23,1,23,1,23,1,24,1,24,1,24,1,24,1,24,1,25,
        1,25,1,25,1,25,1,25,5,25,816,8,25,10,25,12,25,819,9,25,1,25,1,25,
        1,25,1,25,1,26,1,26,1,27,5,27,828,8,27,10,27,12,27,831,9,27,1,27,
        1,27,1,27,1,27,1,28,1,28,5,28,839,8,28,10,28,12,28,842,9,28,1,28,
        1,28,4,28,846,8,28,11,28,12,28,847,1,28,1,28,1,29,1,29,5,29,854,
        8,29,10,29,12,29,857,9,29,1,29,1,29,5,29,861,8,29,10,29,12,29,864,
        9,29,1,29,1,29,1,30,1,30,1,30,1,30,1,31,4,31,873,8,31,11,31,12,31,
        874,1,32,1,32,1,32,1,32,1,32,1,33,1,33,3,33,884,8,33,1,33,1,33,1,
        33,1,34,1,34,1,34,1,34,1,34,1,34,1,35,1,35,1,35,1,35,1,35,1,35,1,
        36,1,36,1,36,1,36,1,36,1,37,1,37,1,37,1,37,1,37,1,38,4,38,912,8,
        38,11,38,12,38,913,1,38,1,38,1,38,1,38,1,38,1,38,1,39,4,39,923,8,
        39,11,39,12,39,924,1,39,1,39,1,40,4,40,930,8,40,11,40,12,40,931,
        1,40,1,40,1,41,1,41,1,41,1,41,1,41,1,42,1,42,3,42,943,8,42,1,42,
        1,42,1,43,1,43,1,43,1,43,1,43,1,44,1,44,1,44,1,44,1,44,1,45,4,45,
        958,8,45,11,45,12,45,959,1,45,1,45,1,46,1,46,1,46,1,46,1,47,1,47,
        1,47,1,47,1,47,1,48,1,48,1,48,1,48,1,48,1,49,1,49,1,49,1,49,1,49,
        1,49,1,50,1,50,1,50,1,50,1,50,1,50,1,51,1,51,1,51,1,51,1,52,1,52,
        1,52,1,52,1,53,1,53,1,53,1,53,1,54,1,54,1,54,1,54,1,55,1,55,1,55,
        1,55,1,56,1,56,1,56,1,56,1,56,1,57,4,57,1016,8,57,11,57,12,57,1017,
        1,57,1,57,1,58,1,58,1,58,1,58,1,58,1,59,1,59,1,59,1,59,1,59,1,59,
        5,59,1033,8,59,10,59,12,59,1036,9,59,1,59,5,59,1039,8,59,10,59,12,
        59,1042,9,59,1,59,1,59,1,59,1,59,1,59,1,59,1,60,1,60,1,60,1,60,1,
        61,4,61,1055,8,61,11,61,12,61,1056,1,61,1,61,1,62,1,62,1,62,1,62,
        1,62,1,62,5,62,1067,8,62,10,62,12,62,1070,9,62,1,62,5,62,1073,8,
        62,10,62,12,62,1076,9,62,1,62,1,62,1,62,1,62,1,62,1,62,1,63,1,63,
        1,63,1,63,1,64,4,64,1089,8,64,11,64,12,64,1090,1,64,1,64,1,65,1,
        65,1,65,1,65,1,65,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,
        66,1,66,1,66,1,66,1,66,1,67,1,67,1,67,1,67,1,68,1,68,1,68,1,68,1,
        69,1,69,1,69,1,69,1,70,1,70,1,70,1,70,1,71,1,71,1,71,1,71,1,71,1,
        71,5,71,1136,8,71,10,71,12,71,1139,9,71,1,71,1,71,1,71,1,71,1,72,
        5,72,1146,8,72,10,72,12,72,1149,9,72,1,72,1,72,1,72,1,72,1,72,1,
        72,1,72,1,72,1,72,1,72,1,72,1,72,5,72,1163,8,72,10,72,12,72,1166,
        9,72,1,73,1,73,1,73,1,73,1,73,1,74,1,74,1,74,1,74,1,75,1,75,1,75,
        1,75,1,76,1,76,1,76,1,76,1,76,1,77,1,77,1,77,1,77,1,77,1,78,1,78,
        4,78,1193,8,78,11,78,12,78,1194,1,78,1,78,1,79,4,79,1200,8,79,11,
        79,12,79,1201,1,79,1,79,1,80,4,80,1207,8,80,11,80,12,80,1208,1,80,
        1,80,1,81,5,81,1214,8,81,10,81,12,81,1217,9,81,1,81,1,81,5,81,1221,
        8,81,10,81,12,81,1224,9,81,1,82,4,82,1227,8,82,11,82,12,82,1228,
        1,83,4,83,1232,8,83,11,83,12,83,1233,1,83,1,83,1,84,1,84,1,84,1,
        84,1,85,1,85,1,85,4,85,1245,8,85,11,85,12,85,1246,1,85,1,85,1,86,
        1,86,1,86,1,86,1,87,1,87,1,87,1,87,1,87,1,88,1,88,1,88,1,88,1,88,
        1,88,1,89,1,89,1,89,1,89,1,90,1,90,1,90,1,90,1,91,1,91,1,91,1,91,
        1,92,1,92,1,92,1,92,1,93,1,93,1,93,1,93,1,94,1,94,1,94,1,94,1,94,
        1,94,1,94,1,94,1,94,1,94,1,94,1,95,1,95,1,95,1,95,1,95,1,95,1,95,
        1,95,1,95,1,95,1,95,1,96,1,96,1,96,1,96,1,96,1,96,1,96,1,96,1,96,
        1,96,1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,98,
        1,98,1,98,1,98,1,98,1,98,1,98,1,98,1,98,1,99,1,99,1,99,1,99,1,99,
        1,100,1,100,1,100,1,100,1,100,1,100,1,100,1,100,1,100,1,101,1,101,
        1,101,1,101,1,101,1,101,1,101,1,102,1,102,1,102,1,102,1,102,1,102,
        1,103,1,103,1,103,1,103,1,103,1,103,1,104,1,104,1,104,1,104,1,104,
        1,104,1,105,1,105,1,105,1,105,1,105,1,105,1,106,1,106,1,106,1,107,
        1,107,1,107,1,107,1,107,1,107,1,107,1,107,1,108,1,108,1,108,1,108,
        1,108,1,108,1,108,1,108,1,109,1,109,1,109,1,109,1,109,1,109,1,109,
        1,109,1,109,1,109,1,109,1,109,1,109,1,110,1,110,1,110,1,110,1,110,
        1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,
        1,110,1,110,1,110,1,110,1,110,1,110,1,111,1,111,1,111,1,111,1,111,
        1,111,1,111,1,111,1,111,1,111,1,111,1,111,1,112,1,112,1,112,1,112,
        1,113,1,113,1,113,1,113,1,113,1,113,1,113,1,113,1,113,1,113,1,114,
        1,114,1,114,1,114,1,114,1,114,1,114,1,114,1,114,1,114,1,114,1,114,
        1,114,1,114,1,114,1,114,1,114,1,114,1,115,1,115,1,115,1,115,1,115,
        1,115,1,115,1,115,1,115,1,116,1,116,1,116,1,116,1,116,1,116,1,116,
        1,116,1,116,1,117,1,117,1,117,1,117,1,117,1,117,1,117,1,117,1,117,
        1,117,1,117,1,117,1,117,1,117,1,118,1,118,1,118,1,118,1,118,1,118,
        1,118,1,118,1,118,1,119,1,119,1,119,1,119,1,119,1,119,1,119,1,119,
        1,119,1,119,1,119,1,120,1,120,1,120,1,120,1,120,1,120,1,120,1,120,
        1,120,1,120,1,120,1,121,1,121,1,121,1,121,1,121,1,121,1,121,1,121,
        1,121,1,122,1,122,1,122,1,122,1,122,1,122,1,122,1,123,1,123,1,123,
        1,123,1,123,1,124,1,124,1,124,1,124,1,125,1,125,1,125,1,125,1,126,
        1,126,1,126,1,126,1,126,1,126,1,126,1,126,1,126,1,126,1,127,1,127,
        1,127,1,127,1,127,1,127,1,127,1,128,1,128,1,128,1,128,1,128,1,128,
        1,128,1,128,1,128,1,128,1,129,1,129,1,129,1,129,1,129,1,129,1,130,
        1,130,1,130,1,130,1,130,1,131,1,131,1,131,1,131,1,131,1,131,1,131,
        1,131,1,131,1,131,1,132,1,132,1,132,1,132,1,132,1,132,1,132,1,132,
        1,132,1,132,1,133,1,133,1,133,1,133,1,133,1,133,1,133,1,133,1,133,
        1,133,1,133,1,133,1,134,1,134,1,134,1,134,1,134,1,134,1,134,1,134,
        1,134,1,135,1,135,1,135,1,135,1,135,1,135,1,135,1,135,1,135,1,136,
        1,136,1,136,1,136,1,136,1,136,1,136,1,136,1,136,1,136,1,136,1,137,
        1,137,1,137,1,137,1,137,1,137,1,137,1,137,1,137,1,137,1,137,1,138,
        1,138,1,138,1,138,1,138,1,138,1,139,1,139,1,139,1,139,1,139,1,139,
        1,139,1,140,1,140,1,140,1,140,1,140,1,140,1,141,1,141,1,141,1,141,
        1,141,1,142,1,142,1,142,1,142,1,142,1,143,1,143,1,143,1,143,1,143,
        1,143,1,143,1,143,1,144,1,144,1,144,1,144,1,145,1,145,1,145,1,145,
        1,145,1,145,1,146,1,146,1,146,1,146,1,146,1,146,1,146,1,146,1,146,
        1,146,1,146,1,146,1,146,1,146,1,146,1,147,1,147,1,147,1,147,1,147,
        1,147,1,147,1,147,1,147,1,147,1,147,1,147,1,148,1,148,1,148,1,148,
        1,148,1,148,1,148,1,148,1,148,1,148,1,149,1,149,1,149,1,149,1,150,
        4,150,1772,8,150,11,150,12,150,1773,1,150,1,150,1,151,4,151,1779,
        8,151,11,151,12,151,1780,1,151,1,151,1,152,4,152,1786,8,152,11,152,
        12,152,1787,1,152,1,152,1,153,1,153,1,153,1,153,1,154,4,154,1797,
        8,154,11,154,12,154,1798,1,155,1,155,1,155,1,155,1,155,1,156,4,156,
        1807,8,156,11,156,12,156,1808,1,157,1,157,1,157,1,157,1,157,1,158,
        1,158,1,158,1,158,1,159,1,159,1,159,1,160,1,160,1,160,1,161,1,161,
        1,161,1,161,5,161,1830,8,161,10,161,12,161,1833,9,161,1,161,1,161,
        1,162,1,162,1,163,1,163,1,164,1,164,1,164,1,165,4,165,1845,8,165,
        11,165,12,165,1846,1,166,1,166,1,166,1,166,1,167,1,167,1,168,1,168,
        1,168,1,168,1,168,1,169,1,169,1,169,1,169,1,170,4,170,1865,8,170,
        11,170,12,170,1866,1,171,1,171,1,171,1,171,1,172,4,172,1874,8,172,
        11,172,12,172,1875,1,173,1,173,1,174,1,174,1,174,1,174,1,174,1,174,
        1,174,1,174,1,174,1,174,1,174,1,174,1,174,1,174,1,174,1,174,1,174,
        1,175,1,175,1,175,1,175,1,175,1,175,1,175,1,175,1,176,1,176,1,176,
        1,176,1,176,1,176,1,176,1,176,1,176,1,176,1,176,1,176,1,176,1,177,
        1,177,1,177,1,177,1,177,1,177,1,177,1,177,1,177,1,177,1,177,1,177,
        1,177,1,177,1,177,1,177,1,177,1,177,1,178,1,178,1,178,1,178,1,178,
        1,178,1,178,1,178,1,178,1,178,1,178,1,178,1,178,1,179,1,179,1,179,
        1,179,1,179,1,179,1,180,1,180,1,180,1,180,1,181,1,181,1,181,1,181,
        1,181,5,181,1964,8,181,10,181,12,181,1967,9,181,3,181,1969,8,181,
        1,182,1,182,1,183,4,183,1974,8,183,11,183,12,183,1975,1,183,1,183,
        1,184,4,184,1981,8,184,11,184,12,184,1982,1,185,1,185,1,186,1,186,
        1,187,1,187,1,187,5,187,1992,8,187,10,187,12,187,1995,9,187,1,187,
        1,187,1,188,1,188,1,188,1,188,1,188,1,188,1,188,5,188,2006,8,188,
        10,188,12,188,2009,9,188,1,188,1,188,1,189,4,189,2014,8,189,11,189,
        12,189,2015,1,189,1,189,1,190,1,190,1,190,1,190,1,190,1,191,1,191,
        1,191,1,191,1,191,1,191,1,192,1,192,1,192,1,192,1,192,1,193,1,193,
        1,193,1,193,1,194,1,194,1,194,1,194,1,194,1,195,1,195,1,195,1,195,
        1,195,1,196,1,196,1,196,1,196,1,196,1,197,4,197,2056,8,197,11,197,
        12,197,2057,1,197,1,197,1,198,1,198,1,198,1,198,1,198,1,199,1,199,
        1,199,1,199,1,199,1,200,4,200,2073,8,200,11,200,12,200,2074,1,201,
        1,201,1,201,1,201,1,201,1,202,1,202,1,202,1,202,4,202,2086,8,202,
        11,202,12,202,2087,1,203,1,203,1,203,1,203,1,203,1,203,1,203,1,204,
        1,204,1,204,1,205,1,205,1,206,4,206,2103,8,206,11,206,12,206,2104,
        1,207,1,207,1,207,1,208,1,208,1,208,1,209,1,209,1,210,1,210,1,211,
        1,211,1,212,1,212,1,213,1,213,1,214,1,214,1,215,1,215,1,216,4,216,
        2128,8,216,11,216,12,216,2129,1,217,4,217,2133,8,217,11,217,12,217,
        2134,1,218,1,218,1,218,1,218,1,218,0,0,219,23,0,25,0,27,0,29,0,31,
        0,33,0,35,0,37,0,39,0,41,0,43,0,45,0,47,0,49,0,51,0,53,30,55,0,57,
        0,59,0,61,0,63,0,65,0,67,0,69,0,71,0,73,31,75,32,77,33,79,34,81,
        35,83,36,85,37,87,0,89,0,91,0,93,0,95,0,97,0,99,0,101,0,103,0,105,
        0,107,0,109,0,111,0,113,0,115,0,117,0,119,0,121,0,123,0,125,0,127,
        0,129,0,131,0,133,0,135,0,137,0,139,0,141,0,143,156,145,0,147,0,
        149,0,151,0,153,0,155,38,157,157,159,158,161,159,163,160,165,39,
        167,40,169,41,171,42,173,43,175,44,177,45,179,46,181,0,183,0,185,
        47,187,48,189,0,191,0,193,0,195,161,197,162,199,0,201,0,203,0,205,
        0,207,0,209,163,211,49,213,50,215,51,217,52,219,53,221,54,223,55,
        225,56,227,57,229,58,231,59,233,60,235,61,237,62,239,63,241,64,243,
        65,245,66,247,67,249,68,251,69,253,70,255,71,257,72,259,73,261,74,
        263,75,265,76,267,77,269,78,271,79,273,80,275,81,277,82,279,83,281,
        84,283,85,285,86,287,87,289,88,291,89,293,90,295,91,297,92,299,93,
        301,94,303,95,305,96,307,97,309,98,311,99,313,100,315,101,317,102,
        319,103,321,104,323,0,325,0,327,0,329,0,331,105,333,0,335,106,337,
        0,339,0,341,107,343,108,345,109,347,110,349,111,351,112,353,113,
        355,114,357,115,359,116,361,117,363,118,365,0,367,119,369,120,371,
        121,373,122,375,123,377,124,379,125,381,126,383,127,385,128,387,
        129,389,0,391,130,393,131,395,132,397,133,399,134,401,135,403,0,
        405,0,407,0,409,136,411,137,413,0,415,0,417,138,419,0,421,0,423,
        139,425,0,427,140,429,141,431,142,433,143,435,144,437,145,439,146,
        441,147,443,148,445,149,447,150,449,151,451,152,453,153,455,154,
        457,155,459,0,23,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,
        19,20,21,22,52,2,0,9,9,32,32,1,0,10,10,2,0,42,43,45,45,1,0,48,57,
        3,0,10,10,34,34,92,92,2,0,10,10,39,39,8,0,9,10,32,32,34,35,39,39,
        45,45,58,58,91,91,123,123,2,0,10,10,58,58,3,0,9,10,32,32,58,58,771,
        0,48,57,65,90,95,95,97,122,170,170,178,179,181,181,185,186,188,190,
        192,214,216,246,248,705,710,721,736,740,748,748,750,750,880,884,
        886,887,890,893,895,895,902,902,904,906,908,908,910,929,931,1013,
        1015,1153,1162,1327,1329,1366,1369,1369,1376,1416,1488,1514,1519,
        1522,1568,1610,1632,1641,1646,1647,1649,1747,1749,1749,1765,1766,
        1774,1788,1791,1791,1808,1808,1810,1839,1869,1957,1969,1969,1984,
        2026,2036,2037,2042,2042,2048,2069,2074,2074,2084,2084,2088,2088,
        2112,2136,2144,2154,2160,2183,2185,2190,2208,2249,2308,2361,2365,
        2365,2384,2384,2392,2401,2406,2415,2417,2432,2437,2444,2447,2448,
        2451,2472,2474,2480,2482,2482,2486,2489,2493,2493,2510,2510,2524,
        2525,2527,2529,2534,2545,2548,2553,2556,2556,2565,2570,2575,2576,
        2579,2600,2602,2608,2610,2611,2613,2614,2616,2617,2649,2652,2654,
        2654,2662,2671,2674,2676,2693,2701,2703,2705,2707,2728,2730,2736,
        2738,2739,2741,2745,2749,2749,2768,2768,2784,2785,2790,2799,2809,
        2809,2821,2828,2831,2832,2835,2856,2858,2864,2866,2867,2869,2873,
        2877,2877,2908,2909,2911,2913,2918,2927,2929,2935,2947,2947,2949,
        2954,2958,2960,2962,2965,2969,2970,2972,2972,2974,2975,2979,2980,
        2984,2986,2990,3001,3024,3024,3046,3058,3077,3084,3086,3088,3090,
        3112,3114,3129,3133,3133,3160,3162,3165,3165,3168,3169,3174,3183,
        3192,3198,3200,3200,3205,3212,3214,3216,3218,3240,3242,3251,3253,
        3257,3261,3261,3293,3294,3296,3297,3302,3311,3313,3314,3332,3340,
        3342,3344,3346,3386,3389,3389,3406,3406,3412,3414,3416,3425,3430,
        3448,3450,3455,3461,3478,3482,3505,3507,3515,3517,3517,3520,3526,
        3558,3567,3585,3632,3634,3635,3648,3654,3664,3673,3713,3714,3716,
        3716,3718,3722,3724,3747,3749,3749,3751,3760,3762,3763,3773,3773,
        3776,3780,3782,3782,3792,3801,3804,3807,3840,3840,3872,3891,3904,
        3911,3913,3948,3976,3980,4096,4138,4159,4169,4176,4181,4186,4189,
        4193,4193,4197,4198,4206,4208,4213,4225,4238,4238,4240,4249,4256,
        4293,4295,4295,4301,4301,4304,4346,4348,4680,4682,4685,4688,4694,
        4696,4696,4698,4701,4704,4744,4746,4749,4752,4784,4786,4789,4792,
        4798,4800,4800,4802,4805,4808,4822,4824,4880,4882,4885,4888,4954,
        4969,4988,4992,5007,5024,5109,5112,5117,5121,5740,5743,5759,5761,
        5786,5792,5866,5870,5880,5888,5905,5919,5937,5952,5969,5984,5996,
        5998,6000,6016,6067,6103,6103,6108,6108,6112,6121,6128,6137,6160,
        6169,6176,6264,6272,6276,6279,6312,6314,6314,6320,6389,6400,6430,
        6470,6509,6512,6516,6528,6571,6576,6601,6608,6618,6656,6678,6688,
        6740,6784,6793,6800,6809,6823,6823,6917,6963,6981,6988,6992,7001,
        7043,7072,7086,7141,7168,7203,7232,7241,7245,7293,7296,7306,7312,
        7354,7357,7359,7401,7404,7406,7411,7413,7414,7418,7418,7424,7615,
        7680,7957,7960,7965,7968,8005,8008,8013,8016,8023,8025,8025,8027,
        8027,8029,8029,8031,8061,8064,8116,8118,8124,8126,8126,8130,8132,
        8134,8140,8144,8147,8150,8155,8160,8172,8178,8180,8182,8188,8304,
        8305,8308,8313,8319,8329,8336,8348,8450,8450,8455,8455,8458,8467,
        8469,8469,8473,8477,8484,8484,8486,8486,8488,8488,8490,8493,8495,
        8505,8508,8511,8517,8521,8526,8526,8528,8585,9312,9371,9450,9471,
        10102,10131,11264,11492,11499,11502,11506,11507,11517,11517,11520,
        11557,11559,11559,11565,11565,11568,11623,11631,11631,11648,11670,
        11680,11686,11688,11694,11696,11702,11704,11710,11712,11718,11720,
        11726,11728,11734,11736,11742,11823,11823,12293,12295,12321,12329,
        12337,12341,12344,12348,12353,12438,12445,12447,12449,12538,12540,
        12543,12549,12591,12593,12686,12690,12693,12704,12735,12784,12799,
        12832,12841,12872,12879,12881,12895,12928,12937,12977,12991,13312,
        19903,19968,42124,42192,42237,42240,42508,42512,42539,42560,42606,
        42623,42653,42656,42735,42775,42783,42786,42888,42891,42957,42960,
        42961,42963,42963,42965,42972,42994,43009,43011,43013,43015,43018,
        43020,43042,43056,43061,43072,43123,43138,43187,43216,43225,43250,
        43255,43259,43259,43261,43262,43264,43301,43312,43334,43360,43388,
        43396,43442,43471,43481,43488,43492,43494,43518,43520,43560,43584,
        43586,43588,43595,43600,43609,43616,43638,43642,43642,43646,43695,
        43697,43697,43701,43702,43705,43709,43712,43712,43714,43714,43739,
        43741,43744,43754,43762,43764,43777,43782,43785,43790,43793,43798,
        43808,43814,43816,43822,43824,43866,43868,43881,43888,44002,44016,
        44025,44032,55203,55216,55238,55243,55291,63744,64109,64112,64217,
        64256,64262,64275,64279,64285,64285,64287,64296,64298,64310,64312,
        64316,64318,64318,64320,64321,64323,64324,64326,64433,64467,64829,
        64848,64911,64914,64967,65008,65019,65136,65140,65142,65276,65296,
        65305,65313,65338,65345,65370,65382,65470,65474,65479,65482,65487,
        65490,65495,65498,65500,65536,65547,65549,65574,65576,65594,65596,
        65597,65599,65613,65616,65629,65664,65786,65799,65843,65856,65912,
        65930,65931,66176,66204,66208,66256,66273,66299,66304,66339,66349,
        66378,66384,66421,66432,66461,66464,66499,66504,66511,66513,66517,
        66560,66717,66720,66729,66736,66771,66776,66811,66816,66855,66864,
        66915,66928,66938,66940,66954,66956,66962,66964,66965,66967,66977,
        66979,66993,66995,67001,67003,67004,67008,67059,67072,67382,67392,
        67413,67424,67431,67456,67461,67463,67504,67506,67514,67584,67589,
        67592,67592,67594,67637,67639,67640,67644,67644,67647,67669,67672,
        67702,67705,67742,67751,67759,67808,67826,67828,67829,67835,67867,
        67872,67897,67968,68023,68028,68047,68050,68096,68112,68115,68117,
        68119,68121,68149,68160,68168,68192,68222,68224,68255,68288,68295,
        68297,68324,68331,68335,68352,68405,68416,68437,68440,68466,68472,
        68497,68521,68527,68608,68680,68736,68786,68800,68850,68858,68899,
        68912,68921,68928,68965,68975,68997,69216,69246,69248,69289,69296,
        69297,69314,69316,69376,69415,69424,69445,69457,69460,69488,69505,
        69552,69579,69600,69622,69635,69687,69714,69743,69745,69746,69749,
        69749,69763,69807,69840,69864,69872,69881,69891,69926,69942,69951,
        69956,69956,69959,69959,69968,70002,70006,70006,70019,70066,70081,
        70084,70096,70106,70108,70108,70113,70132,70144,70161,70163,70187,
        70207,70208,70272,70278,70280,70280,70282,70285,70287,70301,70303,
        70312,70320,70366,70384,70393,70405,70412,70415,70416,70419,70440,
        70442,70448,70450,70451,70453,70457,70461,70461,70480,70480,70493,
        70497,70528,70537,70539,70539,70542,70542,70544,70581,70583,70583,
        70609,70609,70611,70611,70656,70708,70727,70730,70736,70745,70751,
        70753,70784,70831,70852,70853,70855,70855,70864,70873,71040,71086,
        71128,71131,71168,71215,71236,71236,71248,71257,71296,71338,71352,
        71352,71360,71369,71376,71395,71424,71450,71472,71483,71488,71494,
        71680,71723,71840,71922,71935,71942,71945,71945,71948,71955,71957,
        71958,71960,71983,71999,71999,72001,72001,72016,72025,72096,72103,
        72106,72144,72161,72161,72163,72163,72192,72192,72203,72242,72250,
        72250,72272,72272,72284,72329,72349,72349,72368,72440,72640,72672,
        72688,72697,72704,72712,72714,72750,72768,72768,72784,72812,72818,
        72847,72960,72966,72968,72969,72971,73008,73030,73030,73040,73049,
        73056,73061,73063,73064,73066,73097,73112,73112,73120,73129,73440,
        73458,73474,73474,73476,73488,73490,73523,73552,73561,73648,73648,
        73664,73684,73728,74649,74752,74862,74880,75075,77712,77808,77824,
        78895,78913,78918,78944,82938,82944,83526,90368,90397,90416,90425,
        92160,92728,92736,92766,92768,92777,92784,92862,92864,92873,92880,
        92909,92928,92975,92992,92995,93008,93017,93019,93025,93027,93047,
        93053,93071,93504,93548,93552,93561,93760,93846,93952,94026,94032,
        94032,94099,94111,94176,94177,94179,94179,94208,100343,100352,101589,
        101631,101640,110576,110579,110581,110587,110589,110590,110592,110882,
        110898,110898,110928,110930,110933,110933,110948,110951,110960,111355,
        113664,113770,113776,113788,113792,113800,113808,113817,118000,118009,
        119488,119507,119520,119539,119648,119672,119808,119892,119894,119964,
        119966,119967,119970,119970,119973,119974,119977,119980,119982,119993,
        119995,119995,119997,120003,120005,120069,120071,120074,120077,120084,
        120086,120092,120094,120121,120123,120126,120128,120132,120134,120134,
        120138,120144,120146,120485,120488,120512,120514,120538,120540,120570,
        120572,120596,120598,120628,120630,120654,120656,120686,120688,120712,
        120714,120744,120746,120770,120772,120779,120782,120831,122624,122654,
        122661,122666,122928,122989,123136,123180,123191,123197,123200,123209,
        123214,123214,123536,123565,123584,123627,123632,123641,124112,124139,
        124144,124153,124368,124397,124400,124410,124896,124902,124904,124907,
        124909,124910,124912,124926,124928,125124,125127,125135,125184,125251,
        125259,125259,125264,125273,126065,126123,126125,126127,126129,126132,
        126209,126253,126255,126269,126464,126467,126469,126495,126497,126498,
        126500,126500,126503,126503,126505,126514,126516,126519,126521,126521,
        126523,126523,126530,126530,126535,126535,126537,126537,126539,126539,
        126541,126543,126545,126546,126548,126548,126551,126551,126553,126553,
        126555,126555,126557,126557,126559,126559,126561,126562,126564,126564,
        126567,126570,126572,126578,126580,126583,126585,126588,126590,126590,
        126592,126601,126603,126619,126625,126627,126629,126633,126635,126651,
        127232,127244,130032,130041,131072,173791,173824,177977,177984,178205,
        178208,183969,183984,191456,191472,192093,194560,195101,196608,201546,
        201552,205743,2,0,91,91,123,123,2,0,9,10,32,32,2,0,93,93,125,125,
        7,0,10,10,34,34,39,39,91,91,93,93,123,123,125,125,2,0,34,34,39,39,
        2,0,80,80,112,112,2,0,65,65,97,97,2,0,84,84,116,116,2,0,69,69,101,
        101,2,0,82,82,114,114,2,0,78,78,110,110,2,0,85,85,117,117,2,0,76,
        76,108,108,2,0,73,73,105,105,2,0,83,83,115,115,2,0,79,79,111,111,
        2,0,72,72,104,104,772,0,45,45,48,57,65,90,95,95,97,122,170,170,178,
        179,181,181,185,186,188,190,192,214,216,246,248,705,710,721,736,
        740,748,748,750,750,880,884,886,887,890,893,895,895,902,902,904,
        906,908,908,910,929,931,1013,1015,1153,1162,1327,1329,1366,1369,
        1369,1376,1416,1488,1514,1519,1522,1568,1610,1632,1641,1646,1647,
        1649,1747,1749,1749,1765,1766,1774,1788,1791,1791,1808,1808,1810,
        1839,1869,1957,1969,1969,1984,2026,2036,2037,2042,2042,2048,2069,
        2074,2074,2084,2084,2088,2088,2112,2136,2144,2154,2160,2183,2185,
        2190,2208,2249,2308,2361,2365,2365,2384,2384,2392,2401,2406,2415,
        2417,2432,2437,2444,2447,2448,2451,2472,2474,2480,2482,2482,2486,
        2489,2493,2493,2510,2510,2524,2525,2527,2529,2534,2545,2548,2553,
        2556,2556,2565,2570,2575,2576,2579,2600,2602,2608,2610,2611,2613,
        2614,2616,2617,2649,2652,2654,2654,2662,2671,2674,2676,2693,2701,
        2703,2705,2707,2728,2730,2736,2738,2739,2741,2745,2749,2749,2768,
        2768,2784,2785,2790,2799,2809,2809,2821,2828,2831,2832,2835,2856,
        2858,2864,2866,2867,2869,2873,2877,2877,2908,2909,2911,2913,2918,
        2927,2929,2935,2947,2947,2949,2954,2958,2960,2962,2965,2969,2970,
        2972,2972,2974,2975,2979,2980,2984,2986,2990,3001,3024,3024,3046,
        3058,3077,3084,3086,3088,3090,3112,3114,3129,3133,3133,3160,3162,
        3165,3165,3168,3169,3174,3183,3192,3198,3200,3200,3205,3212,3214,
        3216,3218,3240,3242,3251,3253,3257,3261,3261,3293,3294,3296,3297,
        3302,3311,3313,3314,3332,3340,3342,3344,3346,3386,3389,3389,3406,
        3406,3412,3414,3416,3425,3430,3448,3450,3455,3461,3478,3482,3505,
        3507,3515,3517,3517,3520,3526,3558,3567,3585,3632,3634,3635,3648,
        3654,3664,3673,3713,3714,3716,3716,3718,3722,3724,3747,3749,3749,
        3751,3760,3762,3763,3773,3773,3776,3780,3782,3782,3792,3801,3804,
        3807,3840,3840,3872,3891,3904,3911,3913,3948,3976,3980,4096,4138,
        4159,4169,4176,4181,4186,4189,4193,4193,4197,4198,4206,4208,4213,
        4225,4238,4238,4240,4249,4256,4293,4295,4295,4301,4301,4304,4346,
        4348,4680,4682,4685,4688,4694,4696,4696,4698,4701,4704,4744,4746,
        4749,4752,4784,4786,4789,4792,4798,4800,4800,4802,4805,4808,4822,
        4824,4880,4882,4885,4888,4954,4969,4988,4992,5007,5024,5109,5112,
        5117,5121,5740,5743,5759,5761,5786,5792,5866,5870,5880,5888,5905,
        5919,5937,5952,5969,5984,5996,5998,6000,6016,6067,6103,6103,6108,
        6108,6112,6121,6128,6137,6160,6169,6176,6264,6272,6276,6279,6312,
        6314,6314,6320,6389,6400,6430,6470,6509,6512,6516,6528,6571,6576,
        6601,6608,6618,6656,6678,6688,6740,6784,6793,6800,6809,6823,6823,
        6917,6963,6981,6988,6992,7001,7043,7072,7086,7141,7168,7203,7232,
        7241,7245,7293,7296,7306,7312,7354,7357,7359,7401,7404,7406,7411,
        7413,7414,7418,7418,7424,7615,7680,7957,7960,7965,7968,8005,8008,
        8013,8016,8023,8025,8025,8027,8027,8029,8029,8031,8061,8064,8116,
        8118,8124,8126,8126,8130,8132,8134,8140,8144,8147,8150,8155,8160,
        8172,8178,8180,8182,8188,8304,8305,8308,8313,8319,8329,8336,8348,
        8450,8450,8455,8455,8458,8467,8469,8469,8473,8477,8484,8484,8486,
        8486,8488,8488,8490,8493,8495,8505,8508,8511,8517,8521,8526,8526,
        8528,8585,9312,9371,9450,9471,10102,10131,11264,11492,11499,11502,
        11506,11507,11517,11517,11520,11557,11559,11559,11565,11565,11568,
        11623,11631,11631,11648,11670,11680,11686,11688,11694,11696,11702,
        11704,11710,11712,11718,11720,11726,11728,11734,11736,11742,11823,
        11823,12293,12295,12321,12329,12337,12341,12344,12348,12353,12438,
        12445,12447,12449,12538,12540,12543,12549,12591,12593,12686,12690,
        12693,12704,12735,12784,12799,12832,12841,12872,12879,12881,12895,
        12928,12937,12977,12991,13312,19903,19968,42124,42192,42237,42240,
        42508,42512,42539,42560,42606,42623,42653,42656,42735,42775,42783,
        42786,42888,42891,42957,42960,42961,42963,42963,42965,42972,42994,
        43009,43011,43013,43015,43018,43020,43042,43056,43061,43072,43123,
        43138,43187,43216,43225,43250,43255,43259,43259,43261,43262,43264,
        43301,43312,43334,43360,43388,43396,43442,43471,43481,43488,43492,
        43494,43518,43520,43560,43584,43586,43588,43595,43600,43609,43616,
        43638,43642,43642,43646,43695,43697,43697,43701,43702,43705,43709,
        43712,43712,43714,43714,43739,43741,43744,43754,43762,43764,43777,
        43782,43785,43790,43793,43798,43808,43814,43816,43822,43824,43866,
        43868,43881,43888,44002,44016,44025,44032,55203,55216,55238,55243,
        55291,63744,64109,64112,64217,64256,64262,64275,64279,64285,64285,
        64287,64296,64298,64310,64312,64316,64318,64318,64320,64321,64323,
        64324,64326,64433,64467,64829,64848,64911,64914,64967,65008,65019,
        65136,65140,65142,65276,65296,65305,65313,65338,65345,65370,65382,
        65470,65474,65479,65482,65487,65490,65495,65498,65500,65536,65547,
        65549,65574,65576,65594,65596,65597,65599,65613,65616,65629,65664,
        65786,65799,65843,65856,65912,65930,65931,66176,66204,66208,66256,
        66273,66299,66304,66339,66349,66378,66384,66421,66432,66461,66464,
        66499,66504,66511,66513,66517,66560,66717,66720,66729,66736,66771,
        66776,66811,66816,66855,66864,66915,66928,66938,66940,66954,66956,
        66962,66964,66965,66967,66977,66979,66993,66995,67001,67003,67004,
        67008,67059,67072,67382,67392,67413,67424,67431,67456,67461,67463,
        67504,67506,67514,67584,67589,67592,67592,67594,67637,67639,67640,
        67644,67644,67647,67669,67672,67702,67705,67742,67751,67759,67808,
        67826,67828,67829,67835,67867,67872,67897,67968,68023,68028,68047,
        68050,68096,68112,68115,68117,68119,68121,68149,68160,68168,68192,
        68222,68224,68255,68288,68295,68297,68324,68331,68335,68352,68405,
        68416,68437,68440,68466,68472,68497,68521,68527,68608,68680,68736,
        68786,68800,68850,68858,68899,68912,68921,68928,68965,68975,68997,
        69216,69246,69248,69289,69296,69297,69314,69316,69376,69415,69424,
        69445,69457,69460,69488,69505,69552,69579,69600,69622,69635,69687,
        69714,69743,69745,69746,69749,69749,69763,69807,69840,69864,69872,
        69881,69891,69926,69942,69951,69956,69956,69959,69959,69968,70002,
        70006,70006,70019,70066,70081,70084,70096,70106,70108,70108,70113,
        70132,70144,70161,70163,70187,70207,70208,70272,70278,70280,70280,
        70282,70285,70287,70301,70303,70312,70320,70366,70384,70393,70405,
        70412,70415,70416,70419,70440,70442,70448,70450,70451,70453,70457,
        70461,70461,70480,70480,70493,70497,70528,70537,70539,70539,70542,
        70542,70544,70581,70583,70583,70609,70609,70611,70611,70656,70708,
        70727,70730,70736,70745,70751,70753,70784,70831,70852,70853,70855,
        70855,70864,70873,71040,71086,71128,71131,71168,71215,71236,71236,
        71248,71257,71296,71338,71352,71352,71360,71369,71376,71395,71424,
        71450,71472,71483,71488,71494,71680,71723,71840,71922,71935,71942,
        71945,71945,71948,71955,71957,71958,71960,71983,71999,71999,72001,
        72001,72016,72025,72096,72103,72106,72144,72161,72161,72163,72163,
        72192,72192,72203,72242,72250,72250,72272,72272,72284,72329,72349,
        72349,72368,72440,72640,72672,72688,72697,72704,72712,72714,72750,
        72768,72768,72784,72812,72818,72847,72960,72966,72968,72969,72971,
        73008,73030,73030,73040,73049,73056,73061,73063,73064,73066,73097,
        73112,73112,73120,73129,73440,73458,73474,73474,73476,73488,73490,
        73523,73552,73561,73648,73648,73664,73684,73728,74649,74752,74862,
        74880,75075,77712,77808,77824,78895,78913,78918,78944,82938,82944,
        83526,90368,90397,90416,90425,92160,92728,92736,92766,92768,92777,
        92784,92862,92864,92873,92880,92909,92928,92975,92992,92995,93008,
        93017,93019,93025,93027,93047,93053,93071,93504,93548,93552,93561,
        93760,93846,93952,94026,94032,94032,94099,94111,94176,94177,94179,
        94179,94208,100343,100352,101589,101631,101640,110576,110579,110581,
        110587,110589,110590,110592,110882,110898,110898,110928,110930,110933,
        110933,110948,110951,110960,111355,113664,113770,113776,113788,113792,
        113800,113808,113817,118000,118009,119488,119507,119520,119539,119648,
        119672,119808,119892,119894,119964,119966,119967,119970,119970,119973,
        119974,119977,119980,119982,119993,119995,119995,119997,120003,120005,
        120069,120071,120074,120077,120084,120086,120092,120094,120121,120123,
        120126,120128,120132,120134,120134,120138,120144,120146,120485,120488,
        120512,120514,120538,120540,120570,120572,120596,120598,120628,120630,
        120654,120656,120686,120688,120712,120714,120744,120746,120770,120772,
        120779,120782,120831,122624,122654,122661,122666,122928,122989,123136,
        123180,123191,123197,123200,123209,123214,123214,123536,123565,123584,
        123627,123632,123641,124112,124139,124144,124153,124368,124397,124400,
        124410,124896,124902,124904,124907,124909,124910,124912,124926,124928,
        125124,125127,125135,125184,125251,125259,125259,125264,125273,126065,
        126123,126125,126127,126129,126132,126209,126253,126255,126269,126464,
        126467,126469,126495,126497,126498,126500,126500,126503,126503,126505,
        126514,126516,126519,126521,126521,126523,126523,126530,126530,126535,
        126535,126537,126537,126539,126539,126541,126543,126545,126546,126548,
        126548,126551,126551,126553,126553,126555,126555,126557,126557,126559,
        126559,126561,126562,126564,126564,126567,126570,126572,126578,126580,
        126583,126585,126588,126590,126590,126592,126601,126603,126619,126625,
        126627,126629,126633,126635,126651,127232,127244,130032,130041,131072,
        173791,173824,177977,177984,178205,178208,183969,183984,191456,191472,
        192093,194560,195101,196608,201546,201552,205743,3,0,48,57,65,90,
        97,122,4,0,48,57,65,90,95,95,97,122,3,0,9,9,11,12,32,32,2,0,67,67,
        99,99,2,0,70,70,102,102,2,0,77,77,109,109,2,0,86,86,118,118,2,0,
        71,71,103,103,2,0,68,68,100,100,2,0,81,81,113,113,2,0,66,66,98,98,
        2,0,89,89,121,121,2,0,75,75,107,107,2,0,88,88,120,120,2,0,87,87,
        119,119,2,0,10,10,93,93,4,0,43,46,48,57,65,90,97,122,5,0,10,10,34,
        34,92,92,123,123,125,125,4,0,10,10,45,45,60,60,96,96,2,0,45,45,60,
        60,3,0,9,9,32,32,44,44,3,0,9,10,32,32,44,44,3,0,32,32,88,88,120,
        120,7,0,9,10,32,33,40,41,60,60,62,62,91,93,96,96,2214,0,53,1,0,0,
        0,0,55,1,0,0,0,0,57,1,0,0,0,0,59,1,0,0,0,0,61,1,0,0,0,0,63,1,0,0,
        0,0,65,1,0,0,0,0,67,1,0,0,0,0,69,1,0,0,0,0,71,1,0,0,0,1,73,1,0,0,
        0,1,75,1,0,0,0,1,77,1,0,0,0,1,79,1,0,0,0,1,81,1,0,0,0,1,83,1,0,0,
        0,2,85,1,0,0,0,2,87,1,0,0,0,3,89,1,0,0,0,3,91,1,0,0,0,3,93,1,0,0,
        0,3,95,1,0,0,0,3,97,1,0,0,0,4,99,1,0,0,0,4,101,1,0,0,0,4,103,1,0,
        0,0,4,105,1,0,0,0,5,107,1,0,0,0,5,109,1,0,0,0,5,111,1,0,0,0,5,113,
        1,0,0,0,5,115,1,0,0,0,5,117,1,0,0,0,6,119,1,0,0,0,6,121,1,0,0,0,
        6,123,1,0,0,0,6,125,1,0,0,0,6,127,1,0,0,0,6,129,1,0,0,0,6,131,1,
        0,0,0,6,133,1,0,0,0,6,135,1,0,0,0,7,137,1,0,0,0,7,139,1,0,0,0,8,
        141,1,0,0,0,8,143,1,0,0,0,8,145,1,0,0,0,9,147,1,0,0,0,9,149,1,0,
        0,0,9,151,1,0,0,0,10,153,1,0,0,0,10,155,1,0,0,0,10,157,1,0,0,0,10,
        159,1,0,0,0,10,161,1,0,0,0,10,163,1,0,0,0,10,165,1,0,0,0,10,167,
        1,0,0,0,10,169,1,0,0,0,10,171,1,0,0,0,10,173,1,0,0,0,10,175,1,0,
        0,0,10,177,1,0,0,0,10,179,1,0,0,0,10,181,1,0,0,0,10,183,1,0,0,0,
        10,185,1,0,0,0,10,187,1,0,0,0,10,189,1,0,0,0,10,191,1,0,0,0,11,193,
        1,0,0,0,11,195,1,0,0,0,11,197,1,0,0,0,11,199,1,0,0,0,12,201,1,0,
        0,0,12,203,1,0,0,0,12,205,1,0,0,0,12,207,1,0,0,0,12,209,1,0,0,0,
        12,211,1,0,0,0,12,213,1,0,0,0,12,215,1,0,0,0,12,217,1,0,0,0,12,219,
        1,0,0,0,12,221,1,0,0,0,12,223,1,0,0,0,12,225,1,0,0,0,12,227,1,0,
        0,0,12,229,1,0,0,0,12,231,1,0,0,0,12,233,1,0,0,0,12,235,1,0,0,0,
        12,237,1,0,0,0,12,239,1,0,0,0,12,241,1,0,0,0,12,243,1,0,0,0,12,245,
        1,0,0,0,12,247,1,0,0,0,12,249,1,0,0,0,12,251,1,0,0,0,12,253,1,0,
        0,0,12,255,1,0,0,0,12,257,1,0,0,0,12,259,1,0,0,0,12,261,1,0,0,0,
        12,263,1,0,0,0,12,265,1,0,0,0,12,267,1,0,0,0,12,269,1,0,0,0,12,271,
        1,0,0,0,12,273,1,0,0,0,12,275,1,0,0,0,12,277,1,0,0,0,12,279,1,0,
        0,0,12,281,1,0,0,0,12,283,1,0,0,0,12,285,1,0,0,0,12,287,1,0,0,0,
        12,289,1,0,0,0,12,291,1,0,0,0,12,293,1,0,0,0,12,295,1,0,0,0,12,297,
        1,0,0,0,12,299,1,0,0,0,12,301,1,0,0,0,12,303,1,0,0,0,12,305,1,0,
        0,0,12,307,1,0,0,0,12,309,1,0,0,0,12,311,1,0,0,0,12,313,1,0,0,0,
        12,315,1,0,0,0,12,317,1,0,0,0,12,319,1,0,0,0,12,321,1,0,0,0,12,323,
        1,0,0,0,12,325,1,0,0,0,12,327,1,0,0,0,12,329,1,0,0,0,13,331,1,0,
        0,0,13,333,1,0,0,0,14,335,1,0,0,0,14,337,1,0,0,0,14,339,1,0,0,0,
        15,341,1,0,0,0,15,343,1,0,0,0,15,345,1,0,0,0,15,347,1,0,0,0,15,349,
        1,0,0,0,15,351,1,0,0,0,15,353,1,0,0,0,15,355,1,0,0,0,15,357,1,0,
        0,0,16,359,1,0,0,0,16,361,1,0,0,0,16,363,1,0,0,0,16,365,1,0,0,0,
        16,367,1,0,0,0,16,369,1,0,0,0,17,371,1,0,0,0,17,373,1,0,0,0,17,375,
        1,0,0,0,17,377,1,0,0,0,17,379,1,0,0,0,17,381,1,0,0,0,17,383,1,0,
        0,0,17,385,1,0,0,0,17,387,1,0,0,0,17,389,1,0,0,0,17,391,1,0,0,0,
        18,393,1,0,0,0,18,395,1,0,0,0,18,397,1,0,0,0,18,399,1,0,0,0,18,401,
        1,0,0,0,18,403,1,0,0,0,18,405,1,0,0,0,18,407,1,0,0,0,19,409,1,0,
        0,0,19,411,1,0,0,0,19,413,1,0,0,0,19,415,1,0,0,0,20,417,1,0,0,0,
        20,419,1,0,0,0,20,421,1,0,0,0,21,423,1,0,0,0,21,425,1,0,0,0,22,427,
        1,0,0,0,22,429,1,0,0,0,22,431,1,0,0,0,22,433,1,0,0,0,22,435,1,0,
        0,0,22,437,1,0,0,0,22,439,1,0,0,0,22,441,1,0,0,0,22,443,1,0,0,0,
        22,445,1,0,0,0,22,447,1,0,0,0,22,449,1,0,0,0,22,451,1,0,0,0,22,453,
        1,0,0,0,22,455,1,0,0,0,22,457,1,0,0,0,22,459,1,0,0,0,23,468,1,0,
        0,0,25,470,1,0,0,0,27,491,1,0,0,0,29,508,1,0,0,0,31,528,1,0,0,0,
        33,550,1,0,0,0,35,572,1,0,0,0,37,604,1,0,0,0,39,606,1,0,0,0,41,677,
        1,0,0,0,43,706,1,0,0,0,45,711,1,0,0,0,47,722,1,0,0,0,49,744,1,0,
        0,0,51,746,1,0,0,0,53,748,1,0,0,0,55,762,1,0,0,0,57,768,1,0,0,0,
        59,774,1,0,0,0,61,780,1,0,0,0,63,785,1,0,0,0,65,790,1,0,0,0,67,795,
        1,0,0,0,69,800,1,0,0,0,71,805,1,0,0,0,73,810,1,0,0,0,75,824,1,0,
        0,0,77,829,1,0,0,0,79,836,1,0,0,0,81,851,1,0,0,0,83,867,1,0,0,0,
        85,872,1,0,0,0,87,876,1,0,0,0,89,883,1,0,0,0,91,888,1,0,0,0,93,894,
        1,0,0,0,95,900,1,0,0,0,97,905,1,0,0,0,99,911,1,0,0,0,101,922,1,0,
        0,0,103,929,1,0,0,0,105,935,1,0,0,0,107,942,1,0,0,0,109,946,1,0,
        0,0,111,951,1,0,0,0,113,957,1,0,0,0,115,963,1,0,0,0,117,967,1,0,
        0,0,119,972,1,0,0,0,121,977,1,0,0,0,123,983,1,0,0,0,125,989,1,0,
        0,0,127,993,1,0,0,0,129,997,1,0,0,0,131,1001,1,0,0,0,133,1005,1,
        0,0,0,135,1009,1,0,0,0,137,1015,1,0,0,0,139,1021,1,0,0,0,141,1026,
        1,0,0,0,143,1049,1,0,0,0,145,1054,1,0,0,0,147,1060,1,0,0,0,149,1083,
        1,0,0,0,151,1088,1,0,0,0,153,1094,1,0,0,0,155,1099,1,0,0,0,157,1113,
        1,0,0,0,159,1117,1,0,0,0,161,1121,1,0,0,0,163,1125,1,0,0,0,165,1129,
        1,0,0,0,167,1147,1,0,0,0,169,1167,1,0,0,0,171,1172,1,0,0,0,173,1176,
        1,0,0,0,175,1180,1,0,0,0,177,1185,1,0,0,0,179,1190,1,0,0,0,181,1199,
        1,0,0,0,183,1206,1,0,0,0,185,1215,1,0,0,0,187,1226,1,0,0,0,189,1231,
        1,0,0,0,191,1237,1,0,0,0,193,1244,1,0,0,0,195,1250,1,0,0,0,197,1254,
        1,0,0,0,199,1259,1,0,0,0,201,1265,1,0,0,0,203,1269,1,0,0,0,205,1273,
        1,0,0,0,207,1277,1,0,0,0,209,1281,1,0,0,0,211,1285,1,0,0,0,213,1296,
        1,0,0,0,215,1307,1,0,0,0,217,1317,1,0,0,0,219,1328,1,0,0,0,221,1337,
        1,0,0,0,223,1342,1,0,0,0,225,1351,1,0,0,0,227,1358,1,0,0,0,229,1364,
        1,0,0,0,231,1370,1,0,0,0,233,1376,1,0,0,0,235,1382,1,0,0,0,237,1385,
        1,0,0,0,239,1393,1,0,0,0,241,1401,1,0,0,0,243,1414,1,0,0,0,245,1436,
        1,0,0,0,247,1448,1,0,0,0,249,1452,1,0,0,0,251,1462,1,0,0,0,253,1480,
        1,0,0,0,255,1489,1,0,0,0,257,1498,1,0,0,0,259,1512,1,0,0,0,261,1521,
        1,0,0,0,263,1532,1,0,0,0,265,1543,1,0,0,0,267,1552,1,0,0,0,269,1559,
        1,0,0,0,271,1564,1,0,0,0,273,1568,1,0,0,0,275,1572,1,0,0,0,277,1582,
        1,0,0,0,279,1589,1,0,0,0,281,1599,1,0,0,0,283,1605,1,0,0,0,285,1610,
        1,0,0,0,287,1620,1,0,0,0,289,1630,1,0,0,0,291,1642,1,0,0,0,293,1651,
        1,0,0,0,295,1660,1,0,0,0,297,1671,1,0,0,0,299,1682,1,0,0,0,301,1688,
        1,0,0,0,303,1695,1,0,0,0,305,1701,1,0,0,0,307,1706,1,0,0,0,309,1711,
        1,0,0,0,311,1719,1,0,0,0,313,1723,1,0,0,0,315,1729,1,0,0,0,317,1744,
        1,0,0,0,319,1756,1,0,0,0,321,1766,1,0,0,0,323,1771,1,0,0,0,325,1778,
        1,0,0,0,327,1785,1,0,0,0,329,1791,1,0,0,0,331,1796,1,0,0,0,333,1800,
        1,0,0,0,335,1806,1,0,0,0,337,1810,1,0,0,0,339,1815,1,0,0,0,341,1819,
        1,0,0,0,343,1822,1,0,0,0,345,1825,1,0,0,0,347,1836,1,0,0,0,349,1838,
        1,0,0,0,351,1840,1,0,0,0,353,1844,1,0,0,0,355,1848,1,0,0,0,357,1852,
        1,0,0,0,359,1854,1,0,0,0,361,1859,1,0,0,0,363,1864,1,0,0,0,365,1868,
        1,0,0,0,367,1873,1,0,0,0,369,1877,1,0,0,0,371,1879,1,0,0,0,373,1896,
        1,0,0,0,375,1904,1,0,0,0,377,1917,1,0,0,0,379,1935,1,0,0,0,381,1948,
        1,0,0,0,383,1954,1,0,0,0,385,1958,1,0,0,0,387,1970,1,0,0,0,389,1973,
        1,0,0,0,391,1980,1,0,0,0,393,1984,1,0,0,0,395,1986,1,0,0,0,397,1988,
        1,0,0,0,399,1998,1,0,0,0,401,2013,1,0,0,0,403,2019,1,0,0,0,405,2024,
        1,0,0,0,407,2030,1,0,0,0,409,2035,1,0,0,0,411,2039,1,0,0,0,413,2044,
        1,0,0,0,415,2049,1,0,0,0,417,2055,1,0,0,0,419,2061,1,0,0,0,421,2066,
        1,0,0,0,423,2072,1,0,0,0,425,2076,1,0,0,0,427,2081,1,0,0,0,429,2089,
        1,0,0,0,431,2096,1,0,0,0,433,2099,1,0,0,0,435,2102,1,0,0,0,437,2106,
        1,0,0,0,439,2109,1,0,0,0,441,2112,1,0,0,0,443,2114,1,0,0,0,445,2116,
        1,0,0,0,447,2118,1,0,0,0,449,2120,1,0,0,0,451,2122,1,0,0,0,453,2124,
        1,0,0,0,455,2127,1,0,0,0,457,2132,1,0,0,0,459,2136,1,0,0,0,461,466,
        7,0,0,0,462,464,7,0,0,0,463,465,7,0,0,0,464,463,1,0,0,0,464,465,
        1,0,0,0,465,467,1,0,0,0,466,462,1,0,0,0,466,467,1,0,0,0,467,469,
        1,0,0,0,468,461,1,0,0,0,468,469,1,0,0,0,469,24,1,0,0,0,470,472,5,
        35,0,0,471,473,5,35,0,0,472,471,1,0,0,0,472,473,1,0,0,0,473,475,
        1,0,0,0,474,476,5,35,0,0,475,474,1,0,0,0,475,476,1,0,0,0,476,478,
        1,0,0,0,477,479,5,35,0,0,478,477,1,0,0,0,478,479,1,0,0,0,479,481,
        1,0,0,0,480,482,5,35,0,0,481,480,1,0,0,0,481,482,1,0,0,0,482,484,
        1,0,0,0,483,485,5,35,0,0,484,483,1,0,0,0,484,485,1,0,0,0,485,487,
        1,0,0,0,486,488,7,0,0,0,487,486,1,0,0,0,488,489,1,0,0,0,489,487,
        1,0,0,0,489,490,1,0,0,0,490,26,1,0,0,0,491,492,3,23,0,0,492,493,
        5,96,0,0,493,494,5,96,0,0,494,495,5,96,0,0,495,499,1,0,0,0,496,498,
        5,96,0,0,497,496,1,0,0,0,498,501,1,0,0,0,499,497,1,0,0,0,499,500,
        1,0,0,0,500,505,1,0,0,0,501,499,1,0,0,0,502,504,8,1,0,0,503,502,
        1,0,0,0,504,507,1,0,0,0,505,503,1,0,0,0,505,506,1,0,0,0,506,28,1,
        0,0,0,507,505,1,0,0,0,508,509,3,23,0,0,509,510,5,126,0,0,510,511,
        5,126,0,0,511,512,5,126,0,0,512,516,1,0,0,0,513,515,5,126,0,0,514,
        513,1,0,0,0,515,518,1,0,0,0,516,514,1,0,0,0,516,517,1,0,0,0,517,
        522,1,0,0,0,518,516,1,0,0,0,519,521,8,1,0,0,520,519,1,0,0,0,521,
        524,1,0,0,0,522,520,1,0,0,0,522,523,1,0,0,0,523,30,1,0,0,0,524,522,
        1,0,0,0,525,527,7,0,0,0,526,525,1,0,0,0,527,530,1,0,0,0,528,526,
        1,0,0,0,528,529,1,0,0,0,529,531,1,0,0,0,530,528,1,0,0,0,531,535,
        5,124,0,0,532,534,8,1,0,0,533,532,1,0,0,0,534,537,1,0,0,0,535,533,
        1,0,0,0,535,536,1,0,0,0,536,538,1,0,0,0,537,535,1,0,0,0,538,542,
        5,124,0,0,539,541,7,0,0,0,540,539,1,0,0,0,541,544,1,0,0,0,542,540,
        1,0,0,0,542,543,1,0,0,0,543,545,1,0,0,0,544,542,1,0,0,0,545,546,
        5,10,0,0,546,32,1,0,0,0,547,549,7,0,0,0,548,547,1,0,0,0,549,552,
        1,0,0,0,550,548,1,0,0,0,550,551,1,0,0,0,551,557,1,0,0,0,552,550,
        1,0,0,0,553,558,7,2,0,0,554,555,3,35,6,0,555,556,5,46,0,0,556,558,
        1,0,0,0,557,553,1,0,0,0,557,554,1,0,0,0,558,560,1,0,0,0,559,561,
        7,0,0,0,560,559,1,0,0,0,561,562,1,0,0,0,562,560,1,0,0,0,562,563,
        1,0,0,0,563,567,1,0,0,0,564,566,8,1,0,0,565,564,1,0,0,0,566,569,
        1,0,0,0,567,565,1,0,0,0,567,568,1,0,0,0,568,570,1,0,0,0,569,567,
        1,0,0,0,570,571,5,10,0,0,571,34,1,0,0,0,572,574,7,3,0,0,573,575,
        7,3,0,0,574,573,1,0,0,0,574,575,1,0,0,0,575,577,1,0,0,0,576,578,
        7,3,0,0,577,576,1,0,0,0,577,578,1,0,0,0,578,580,1,0,0,0,579,581,
        7,3,0,0,580,579,1,0,0,0,580,581,1,0,0,0,581,583,1,0,0,0,582,584,
        7,3,0,0,583,582,1,0,0,0,583,584,1,0,0,0,584,586,1,0,0,0,585,587,
        7,3,0,0,586,585,1,0,0,0,586,587,1,0,0,0,587,589,1,0,0,0,588,590,
        7,3,0,0,589,588,1,0,0,0,589,590,1,0,0,0,590,592,1,0,0,0,591,593,
        7,3,0,0,592,591,1,0,0,0,592,593,1,0,0,0,593,595,1,0,0,0,594,596,
        7,3,0,0,595,594,1,0,0,0,595,596,1,0,0,0,596,36,1,0,0,0,597,602,5,
        32,0,0,598,600,5,32,0,0,599,601,5,32,0,0,600,599,1,0,0,0,600,601,
        1,0,0,0,601,603,1,0,0,0,602,598,1,0,0,0,602,603,1,0,0,0,603,605,
        1,0,0,0,604,597,1,0,0,0,604,605,1,0,0,0,605,38,1,0,0,0,606,664,3,
        37,7,0,607,611,5,45,0,0,608,610,7,0,0,0,609,608,1,0,0,0,610,613,
        1,0,0,0,611,609,1,0,0,0,611,612,1,0,0,0,612,614,1,0,0,0,613,611,
        1,0,0,0,614,622,5,45,0,0,615,617,7,0,0,0,616,615,1,0,0,0,617,620,
        1,0,0,0,618,616,1,0,0,0,618,619,1,0,0,0,619,621,1,0,0,0,620,618,
        1,0,0,0,621,623,5,45,0,0,622,618,1,0,0,0,623,624,1,0,0,0,624,622,
        1,0,0,0,624,625,1,0,0,0,625,665,1,0,0,0,626,630,5,42,0,0,627,629,
        7,0,0,0,628,627,1,0,0,0,629,632,1,0,0,0,630,628,1,0,0,0,630,631,
        1,0,0,0,631,633,1,0,0,0,632,630,1,0,0,0,633,641,5,42,0,0,634,636,
        7,0,0,0,635,634,1,0,0,0,636,639,1,0,0,0,637,635,1,0,0,0,637,638,
        1,0,0,0,638,640,1,0,0,0,639,637,1,0,0,0,640,642,5,42,0,0,641,637,
        1,0,0,0,642,643,1,0,0,0,643,641,1,0,0,0,643,644,1,0,0,0,644,665,
        1,0,0,0,645,649,5,95,0,0,646,648,7,0,0,0,647,646,1,0,0,0,648,651,
        1,0,0,0,649,647,1,0,0,0,649,650,1,0,0,0,650,652,1,0,0,0,651,649,
        1,0,0,0,652,660,5,95,0,0,653,655,7,0,0,0,654,653,1,0,0,0,655,658,
        1,0,0,0,656,654,1,0,0,0,656,657,1,0,0,0,657,659,1,0,0,0,658,656,
        1,0,0,0,659,661,5,95,0,0,660,656,1,0,0,0,661,662,1,0,0,0,662,660,
        1,0,0,0,662,663,1,0,0,0,663,665,1,0,0,0,664,607,1,0,0,0,664,626,
        1,0,0,0,664,645,1,0,0,0,665,669,1,0,0,0,666,668,7,0,0,0,667,666,
        1,0,0,0,668,671,1,0,0,0,669,667,1,0,0,0,669,670,1,0,0,0,670,672,
        1,0,0,0,671,669,1,0,0,0,672,673,5,10,0,0,673,40,1,0,0,0,674,676,
        7,0,0,0,675,674,1,0,0,0,676,679,1,0,0,0,677,675,1,0,0,0,677,678,
        1,0,0,0,678,680,1,0,0,0,679,677,1,0,0,0,680,681,5,60,0,0,681,682,
        5,33,0,0,682,683,5,45,0,0,683,684,5,45,0,0,684,688,1,0,0,0,685,687,
        8,1,0,0,686,685,1,0,0,0,687,690,1,0,0,0,688,686,1,0,0,0,688,689,
        1,0,0,0,689,691,1,0,0,0,690,688,1,0,0,0,691,692,5,45,0,0,692,693,
        5,45,0,0,693,694,5,62,0,0,694,698,1,0,0,0,695,697,7,0,0,0,696,695,
        1,0,0,0,697,700,1,0,0,0,698,696,1,0,0,0,698,699,1,0,0,0,699,701,
        1,0,0,0,700,698,1,0,0,0,701,702,5,10,0,0,702,42,1,0,0,0,703,705,
        7,0,0,0,704,703,1,0,0,0,705,708,1,0,0,0,706,704,1,0,0,0,706,707,
        1,0,0,0,707,709,1,0,0,0,708,706,1,0,0,0,709,710,5,10,0,0,710,44,
        1,0,0,0,711,717,5,34,0,0,712,716,8,4,0,0,713,714,5,92,0,0,714,716,
        8,1,0,0,715,712,1,0,0,0,715,713,1,0,0,0,716,719,1,0,0,0,717,715,
        1,0,0,0,717,718,1,0,0,0,718,720,1,0,0,0,719,717,1,0,0,0,720,721,
        5,34,0,0,721,46,1,0,0,0,722,728,5,39,0,0,723,727,8,5,0,0,724,725,
        5,39,0,0,725,727,5,39,0,0,726,723,1,0,0,0,726,724,1,0,0,0,727,730,
        1,0,0,0,728,726,1,0,0,0,728,729,1,0,0,0,729,731,1,0,0,0,730,728,
        1,0,0,0,731,732,5,39,0,0,732,48,1,0,0,0,733,745,3,45,11,0,734,745,
        3,47,12,0,735,741,8,6,0,0,736,740,8,7,0,0,737,738,5,58,0,0,738,740,
        8,8,0,0,739,736,1,0,0,0,739,737,1,0,0,0,740,743,1,0,0,0,741,739,
        1,0,0,0,741,742,1,0,0,0,742,745,1,0,0,0,743,741,1,0,0,0,744,733,
        1,0,0,0,744,734,1,0,0,0,744,735,1,0,0,0,745,50,1,0,0,0,746,747,7,
        9,0,0,747,52,1,0,0,0,748,749,5,45,0,0,749,750,5,45,0,0,750,751,5,
        45,0,0,751,755,1,0,0,0,752,754,7,0,0,0,753,752,1,0,0,0,754,757,1,
        0,0,0,755,753,1,0,0,0,755,756,1,0,0,0,756,758,1,0,0,0,757,755,1,
        0,0,0,758,759,5,10,0,0,759,760,1,0,0,0,760,761,6,15,0,0,761,54,1,
        0,0,0,762,763,3,25,1,0,763,764,1,0,0,0,764,765,6,16,1,0,765,766,
        6,16,2,0,766,767,6,16,3,0,767,56,1,0,0,0,768,769,3,27,2,0,769,770,
        6,17,4,0,770,771,1,0,0,0,771,772,6,17,5,0,772,773,6,17,6,0,773,58,
        1,0,0,0,774,775,3,29,3,0,775,776,6,18,7,0,776,777,1,0,0,0,777,778,
        6,18,5,0,778,779,6,18,8,0,779,60,1,0,0,0,780,781,3,31,4,0,781,782,
        1,0,0,0,782,783,6,19,9,0,783,784,6,19,2,0,784,62,1,0,0,0,785,786,
        3,39,8,0,786,787,1,0,0,0,787,788,6,20,10,0,788,789,6,20,2,0,789,
        64,1,0,0,0,790,791,3,33,5,0,791,792,1,0,0,0,792,793,6,21,11,0,793,
        794,6,21,2,0,794,66,1,0,0,0,795,796,3,41,9,0,796,797,1,0,0,0,797,
        798,6,22,12,0,798,799,6,22,2,0,799,68,1,0,0,0,800,801,3,43,10,0,
        801,802,1,0,0,0,802,803,6,23,13,0,803,804,6,23,2,0,804,70,1,0,0,
        0,805,806,8,1,0,0,806,807,1,0,0,0,807,808,6,24,14,0,808,809,6,24,
        15,0,809,72,1,0,0,0,810,811,5,45,0,0,811,812,5,45,0,0,812,813,5,
        45,0,0,813,817,1,0,0,0,814,816,7,0,0,0,815,814,1,0,0,0,816,819,1,
        0,0,0,817,815,1,0,0,0,817,818,1,0,0,0,818,820,1,0,0,0,819,817,1,
        0,0,0,820,821,5,10,0,0,821,822,1,0,0,0,822,823,6,25,2,0,823,74,1,
        0,0,0,824,825,3,43,10,0,825,76,1,0,0,0,826,828,7,0,0,0,827,826,1,
        0,0,0,828,831,1,0,0,0,829,827,1,0,0,0,829,830,1,0,0,0,830,832,1,
        0,0,0,831,829,1,0,0,0,832,833,5,35,0,0,833,834,1,0,0,0,834,835,6,
        27,3,0,835,78,1,0,0,0,836,840,3,49,13,0,837,839,7,0,0,0,838,837,
        1,0,0,0,839,842,1,0,0,0,840,838,1,0,0,0,840,841,1,0,0,0,841,843,
        1,0,0,0,842,840,1,0,0,0,843,845,5,58,0,0,844,846,7,0,0,0,845,844,
        1,0,0,0,846,847,1,0,0,0,847,845,1,0,0,0,847,848,1,0,0,0,848,849,
        1,0,0,0,849,850,6,28,16,0,850,80,1,0,0,0,851,855,3,49,13,0,852,854,
        7,0,0,0,853,852,1,0,0,0,854,857,1,0,0,0,855,853,1,0,0,0,855,856,
        1,0,0,0,856,858,1,0,0,0,857,855,1,0,0,0,858,862,5,58,0,0,859,861,
        7,0,0,0,860,859,1,0,0,0,861,864,1,0,0,0,862,860,1,0,0,0,862,863,
        1,0,0,0,863,865,1,0,0,0,864,862,1,0,0,0,865,866,5,10,0,0,866,82,
        1,0,0,0,867,868,8,1,0,0,868,869,1,0,0,0,869,870,6,30,17,0,870,84,
        1,0,0,0,871,873,8,1,0,0,872,871,1,0,0,0,873,874,1,0,0,0,874,872,
        1,0,0,0,874,875,1,0,0,0,875,86,1,0,0,0,876,877,5,10,0,0,877,878,
        1,0,0,0,878,879,6,32,18,0,879,880,6,32,0,0,880,88,1,0,0,0,881,884,
        3,45,11,0,882,884,3,47,12,0,883,881,1,0,0,0,883,882,1,0,0,0,884,
        885,1,0,0,0,885,886,6,33,19,0,886,887,6,33,20,0,887,90,1,0,0,0,888,
        889,7,10,0,0,889,890,1,0,0,0,890,891,6,34,21,0,891,892,6,34,20,0,
        892,893,6,34,22,0,893,92,1,0,0,0,894,895,5,35,0,0,895,896,1,0,0,
        0,896,897,6,35,23,0,897,898,6,35,0,0,898,899,6,35,3,0,899,94,1,0,
        0,0,900,901,5,10,0,0,901,902,1,0,0,0,902,903,6,36,18,0,903,904,6,
        36,0,0,904,96,1,0,0,0,905,906,8,1,0,0,906,907,1,0,0,0,907,908,6,
        37,24,0,908,909,6,37,20,0,909,98,1,0,0,0,910,912,7,0,0,0,911,910,
        1,0,0,0,912,913,1,0,0,0,913,911,1,0,0,0,913,914,1,0,0,0,914,915,
        1,0,0,0,915,916,5,35,0,0,916,917,1,0,0,0,917,918,6,38,23,0,918,919,
        6,38,0,0,919,920,6,38,3,0,920,100,1,0,0,0,921,923,7,0,0,0,922,921,
        1,0,0,0,923,924,1,0,0,0,924,922,1,0,0,0,924,925,1,0,0,0,925,926,
        1,0,0,0,926,927,6,39,24,0,927,102,1,0,0,0,928,930,8,11,0,0,929,928,
        1,0,0,0,930,931,1,0,0,0,931,929,1,0,0,0,931,932,1,0,0,0,932,933,
        1,0,0,0,933,934,6,40,24,0,934,104,1,0,0,0,935,936,5,10,0,0,936,937,
        1,0,0,0,937,938,6,41,18,0,938,939,6,41,0,0,939,106,1,0,0,0,940,943,
        3,45,11,0,941,943,3,47,12,0,942,940,1,0,0,0,942,941,1,0,0,0,943,
        944,1,0,0,0,944,945,6,42,19,0,945,108,1,0,0,0,946,947,7,10,0,0,947,
        948,1,0,0,0,948,949,6,43,21,0,949,950,6,43,22,0,950,110,1,0,0,0,
        951,952,7,12,0,0,952,953,1,0,0,0,953,954,6,44,25,0,954,955,6,44,
        26,0,955,112,1,0,0,0,956,958,8,13,0,0,957,956,1,0,0,0,958,959,1,
        0,0,0,959,957,1,0,0,0,959,960,1,0,0,0,960,961,1,0,0,0,961,962,6,
        45,24,0,962,114,1,0,0,0,963,964,7,14,0,0,964,965,1,0,0,0,965,966,
        6,46,24,0,966,116,1,0,0,0,967,968,5,10,0,0,968,969,1,0,0,0,969,970,
        6,47,18,0,970,971,6,47,0,0,971,118,1,0,0,0,972,973,3,25,1,0,973,
        974,1,0,0,0,974,975,6,48,1,0,975,976,6,48,3,0,976,120,1,0,0,0,977,
        978,3,27,2,0,978,979,6,49,27,0,979,980,1,0,0,0,980,981,6,49,5,0,
        981,982,6,49,6,0,982,122,1,0,0,0,983,984,3,29,3,0,984,985,6,50,28,
        0,985,986,1,0,0,0,986,987,6,50,5,0,987,988,6,50,8,0,988,124,1,0,
        0,0,989,990,3,31,4,0,990,991,1,0,0,0,991,992,6,51,9,0,992,126,1,
        0,0,0,993,994,3,39,8,0,994,995,1,0,0,0,995,996,6,52,10,0,996,128,
        1,0,0,0,997,998,3,33,5,0,998,999,1,0,0,0,999,1000,6,53,11,0,1000,
        130,1,0,0,0,1001,1002,3,41,9,0,1002,1003,1,0,0,0,1003,1004,6,54,
        12,0,1004,132,1,0,0,0,1005,1006,3,43,10,0,1006,1007,1,0,0,0,1007,
        1008,6,55,13,0,1008,134,1,0,0,0,1009,1010,8,1,0,0,1010,1011,1,0,
        0,0,1011,1012,6,56,14,0,1012,1013,6,56,15,0,1013,136,1,0,0,0,1014,
        1016,8,1,0,0,1015,1014,1,0,0,0,1016,1017,1,0,0,0,1017,1015,1,0,0,
        0,1017,1018,1,0,0,0,1018,1019,1,0,0,0,1019,1020,6,57,29,0,1020,138,
        1,0,0,0,1021,1022,5,10,0,0,1022,1023,1,0,0,0,1023,1024,6,58,18,0,
        1024,1025,6,58,2,0,1025,140,1,0,0,0,1026,1027,3,23,0,0,1027,1028,
        5,96,0,0,1028,1029,5,96,0,0,1029,1030,5,96,0,0,1030,1034,1,0,0,0,
        1031,1033,5,96,0,0,1032,1031,1,0,0,0,1033,1036,1,0,0,0,1034,1032,
        1,0,0,0,1034,1035,1,0,0,0,1035,1040,1,0,0,0,1036,1034,1,0,0,0,1037,
        1039,7,0,0,0,1038,1037,1,0,0,0,1039,1042,1,0,0,0,1040,1038,1,0,0,
        0,1040,1041,1,0,0,0,1041,1043,1,0,0,0,1042,1040,1,0,0,0,1043,1044,
        5,10,0,0,1044,1045,4,59,0,0,1045,1046,1,0,0,0,1046,1047,6,59,30,
        0,1047,1048,6,59,2,0,1048,142,1,0,0,0,1049,1050,5,10,0,0,1050,1051,
        1,0,0,0,1051,1052,6,60,31,0,1052,144,1,0,0,0,1053,1055,8,1,0,0,1054,
        1053,1,0,0,0,1055,1056,1,0,0,0,1056,1054,1,0,0,0,1056,1057,1,0,0,
        0,1057,1058,1,0,0,0,1058,1059,6,61,32,0,1059,146,1,0,0,0,1060,1061,
        3,23,0,0,1061,1062,5,126,0,0,1062,1063,5,126,0,0,1063,1064,5,126,
        0,0,1064,1068,1,0,0,0,1065,1067,5,126,0,0,1066,1065,1,0,0,0,1067,
        1070,1,0,0,0,1068,1066,1,0,0,0,1068,1069,1,0,0,0,1069,1074,1,0,0,
        0,1070,1068,1,0,0,0,1071,1073,7,0,0,0,1072,1071,1,0,0,0,1073,1076,
        1,0,0,0,1074,1072,1,0,0,0,1074,1075,1,0,0,0,1075,1077,1,0,0,0,1076,
        1074,1,0,0,0,1077,1078,5,10,0,0,1078,1079,4,62,1,0,1079,1080,1,0,
        0,0,1080,1081,6,62,30,0,1081,1082,6,62,2,0,1082,148,1,0,0,0,1083,
        1084,5,10,0,0,1084,1085,1,0,0,0,1085,1086,6,63,31,0,1086,150,1,0,
        0,0,1087,1089,8,1,0,0,1088,1087,1,0,0,0,1089,1090,1,0,0,0,1090,1088,
        1,0,0,0,1090,1091,1,0,0,0,1091,1092,1,0,0,0,1092,1093,6,64,32,0,
        1093,152,1,0,0,0,1094,1095,5,10,0,0,1095,1096,1,0,0,0,1096,1097,
        6,65,18,0,1097,1098,6,65,26,0,1098,154,1,0,0,0,1099,1100,5,91,0,
        0,1100,1101,7,15,0,0,1101,1102,7,16,0,0,1102,1103,7,17,0,0,1103,
        1104,7,17,0,0,1104,1105,7,18,0,0,1105,1106,7,19,0,0,1106,1107,7,
        20,0,0,1107,1108,1,0,0,0,1108,1109,5,58,0,0,1109,1110,5,34,0,0,1110,
        1111,1,0,0,0,1111,1112,6,66,33,0,1112,156,1,0,0,0,1113,1114,5,91,
        0,0,1114,1115,1,0,0,0,1115,1116,6,67,34,0,1116,158,1,0,0,0,1117,
        1118,5,93,0,0,1118,1119,1,0,0,0,1119,1120,6,68,35,0,1120,160,1,0,
        0,0,1121,1122,5,58,0,0,1122,1123,1,0,0,0,1123,1124,6,69,36,0,1124,
        162,1,0,0,0,1125,1126,5,45,0,0,1126,1127,1,0,0,0,1127,1128,6,70,
        37,0,1128,164,1,0,0,0,1129,1130,5,60,0,0,1130,1131,5,33,0,0,1131,
        1132,5,45,0,0,1132,1133,5,45,0,0,1133,1137,1,0,0,0,1134,1136,8,1,
        0,0,1135,1134,1,0,0,0,1136,1139,1,0,0,0,1137,1135,1,0,0,0,1137,1138,
        1,0,0,0,1138,1140,1,0,0,0,1139,1137,1,0,0,0,1140,1141,5,45,0,0,1141,
        1142,5,45,0,0,1142,1143,5,62,0,0,1143,166,1,0,0,0,1144,1146,3,51,
        14,0,1145,1144,1,0,0,0,1146,1149,1,0,0,0,1147,1145,1,0,0,0,1147,
        1148,1,0,0,0,1148,1150,1,0,0,0,1149,1147,1,0,0,0,1150,1151,5,89,
        0,0,1151,1152,5,89,0,0,1152,1153,5,89,0,0,1153,1154,5,89,0,0,1154,
        1155,5,45,0,0,1155,1156,5,77,0,0,1156,1157,5,77,0,0,1157,1158,5,
        45,0,0,1158,1159,5,68,0,0,1159,1160,5,68,0,0,1160,1164,1,0,0,0,1161,
        1163,3,51,14,0,1162,1161,1,0,0,0,1163,1166,1,0,0,0,1164,1162,1,0,
        0,0,1164,1165,1,0,0,0,1165,168,1,0,0,0,1166,1164,1,0,0,0,1167,1168,
        7,19,0,0,1168,1169,7,21,0,0,1169,1170,7,22,0,0,1170,1171,7,18,0,
        0,1171,170,1,0,0,0,1172,1173,7,23,0,0,1173,1174,7,24,0,0,1174,1175,
        7,25,0,0,1175,172,1,0,0,0,1176,1177,7,21,0,0,1177,1178,7,19,0,0,
        1178,1179,7,22,0,0,1179,174,1,0,0,0,1180,1181,7,22,0,0,1181,1182,
        7,23,0,0,1182,1183,7,18,0,0,1183,1184,7,20,0,0,1184,176,1,0,0,0,
        1185,1186,7,15,0,0,1186,1187,7,16,0,0,1187,1188,7,17,0,0,1188,1189,
        7,26,0,0,1189,178,1,0,0,0,1190,1192,5,64,0,0,1191,1193,7,27,0,0,
        1192,1191,1,0,0,0,1193,1194,1,0,0,0,1194,1192,1,0,0,0,1194,1195,
        1,0,0,0,1195,1196,1,0,0,0,1196,1197,5,47,0,0,1197,180,1,0,0,0,1198,
        1200,7,3,0,0,1199,1198,1,0,0,0,1200,1201,1,0,0,0,1201,1199,1,0,0,
        0,1201,1202,1,0,0,0,1202,1203,1,0,0,0,1203,1204,6,79,38,0,1204,182,
        1,0,0,0,1205,1207,7,28,0,0,1206,1205,1,0,0,0,1207,1208,1,0,0,0,1208,
        1206,1,0,0,0,1208,1209,1,0,0,0,1209,1210,1,0,0,0,1210,1211,6,80,
        39,0,1211,184,1,0,0,0,1212,1214,7,29,0,0,1213,1212,1,0,0,0,1214,
        1217,1,0,0,0,1215,1213,1,0,0,0,1215,1216,1,0,0,0,1216,1218,1,0,0,
        0,1217,1215,1,0,0,0,1218,1222,5,95,0,0,1219,1221,7,29,0,0,1220,1219,
        1,0,0,0,1221,1224,1,0,0,0,1222,1220,1,0,0,0,1222,1223,1,0,0,0,1223,
        186,1,0,0,0,1224,1222,1,0,0,0,1225,1227,3,51,14,0,1226,1225,1,0,
        0,0,1227,1228,1,0,0,0,1228,1226,1,0,0,0,1228,1229,1,0,0,0,1229,188,
        1,0,0,0,1230,1232,7,30,0,0,1231,1230,1,0,0,0,1232,1233,1,0,0,0,1233,
        1231,1,0,0,0,1233,1234,1,0,0,0,1234,1235,1,0,0,0,1235,1236,6,83,
        40,0,1236,190,1,0,0,0,1237,1238,9,0,0,0,1238,1239,1,0,0,0,1239,1240,
        6,84,41,0,1240,192,1,0,0,0,1241,1245,8,4,0,0,1242,1243,5,92,0,0,
        1243,1245,8,1,0,0,1244,1241,1,0,0,0,1244,1242,1,0,0,0,1245,1246,
        1,0,0,0,1246,1244,1,0,0,0,1246,1247,1,0,0,0,1247,1248,1,0,0,0,1248,
        1249,6,85,42,0,1249,194,1,0,0,0,1250,1251,5,92,0,0,1251,1252,1,0,
        0,0,1252,1253,6,86,42,0,1253,196,1,0,0,0,1254,1255,5,34,0,0,1255,
        1256,1,0,0,0,1256,1257,6,87,43,0,1257,1258,6,87,26,0,1258,198,1,
        0,0,0,1259,1260,5,10,0,0,1260,1261,1,0,0,0,1261,1262,6,88,18,0,1262,
        1263,6,88,26,0,1263,1264,6,88,26,0,1264,200,1,0,0,0,1265,1266,5,
        91,0,0,1266,1267,1,0,0,0,1267,1268,6,89,34,0,1268,202,1,0,0,0,1269,
        1270,5,93,0,0,1270,1271,1,0,0,0,1271,1272,6,90,35,0,1272,204,1,0,
        0,0,1273,1274,5,58,0,0,1274,1275,1,0,0,0,1275,1276,6,91,36,0,1276,
        206,1,0,0,0,1277,1278,5,45,0,0,1278,1279,1,0,0,0,1279,1280,6,92,
        37,0,1280,208,1,0,0,0,1281,1282,5,46,0,0,1282,1283,1,0,0,0,1283,
        1284,6,93,44,0,1284,210,1,0,0,0,1285,1286,5,115,0,0,1286,1287,5,
        110,0,0,1287,1288,5,97,0,0,1288,1289,5,107,0,0,1289,1290,5,101,0,
        0,1290,1291,5,95,0,0,1291,1292,5,99,0,0,1292,1293,5,97,0,0,1293,
        1294,5,115,0,0,1294,1295,5,101,0,0,1295,212,1,0,0,0,1296,1297,5,
        107,0,0,1297,1298,5,101,0,0,1298,1299,5,98,0,0,1299,1300,5,97,0,
        0,1300,1301,5,98,0,0,1301,1302,5,45,0,0,1302,1303,5,99,0,0,1303,
        1304,5,97,0,0,1304,1305,5,115,0,0,1305,1306,5,101,0,0,1306,214,1,
        0,0,0,1307,1308,5,99,0,0,1308,1309,5,97,0,0,1309,1310,5,109,0,0,
        1310,1311,5,101,0,0,1311,1312,5,108,0,0,1312,1313,5,67,0,0,1313,
        1314,5,97,0,0,1314,1315,5,115,0,0,1315,1316,5,101,0,0,1316,216,1,
        0,0,0,1317,1318,5,80,0,0,1318,1319,5,97,0,0,1319,1320,5,115,0,0,
        1320,1321,5,99,0,0,1321,1322,5,97,0,0,1322,1323,5,108,0,0,1323,1324,
        5,67,0,0,1324,1325,5,97,0,0,1325,1326,5,115,0,0,1326,1327,5,101,
        0,0,1327,218,1,0,0,0,1328,1329,5,102,0,0,1329,1330,5,105,0,0,1330,
        1331,5,108,0,0,1331,1332,5,101,0,0,1332,1333,5,110,0,0,1333,1334,
        5,97,0,0,1334,1335,5,109,0,0,1335,1336,5,101,0,0,1336,220,1,0,0,
        0,1337,1338,5,99,0,0,1338,1339,5,97,0,0,1339,1340,5,115,0,0,1340,
        1341,5,101,0,0,1341,222,1,0,0,0,1342,1343,7,15,0,0,1343,1344,7,19,
        0,0,1344,1345,7,18,0,0,1345,1346,7,24,0,0,1346,1347,7,18,0,0,1347,
        1348,7,20,0,0,1348,1349,7,31,0,0,1349,1350,7,18,0,0,1350,224,1,0,
        0,0,1351,1352,7,32,0,0,1352,1353,7,25,0,0,1353,1354,7,19,0,0,1354,
        1355,7,33,0,0,1355,1356,7,16,0,0,1356,1357,7,17,0,0,1357,226,1,0,
        0,0,1358,1359,7,34,0,0,1359,1360,7,16,0,0,1360,1361,7,22,0,0,1361,
        1362,7,21,0,0,1362,1363,7,18,0,0,1363,228,1,0,0,0,1364,1365,7,31,
        0,0,1365,1366,7,25,0,0,1366,1367,7,21,0,0,1367,1368,7,20,0,0,1368,
        1369,7,17,0,0,1369,230,1,0,0,0,1370,1371,7,19,0,0,1371,1372,7,16,
        0,0,1372,1373,7,20,0,0,1373,1374,7,35,0,0,1374,1375,7,18,0,0,1375,
        232,1,0,0,0,1376,1377,7,25,0,0,1377,1378,7,19,0,0,1378,1379,7,36,
        0,0,1379,1380,7,18,0,0,1380,1381,7,19,0,0,1381,234,1,0,0,0,1382,
        1383,7,23,0,0,1383,1384,7,25,0,0,1384,236,1,0,0,0,1385,1386,7,31,
        0,0,1386,1387,7,25,0,0,1387,1388,7,20,0,0,1388,1389,7,17,0,0,1389,
        1390,7,18,0,0,1390,1391,7,20,0,0,1391,1392,7,17,0,0,1392,238,1,0,
        0,0,1393,1394,7,15,0,0,1394,1395,7,16,0,0,1395,1396,7,17,0,0,1396,
        1397,7,17,0,0,1397,1398,7,18,0,0,1398,1399,7,19,0,0,1399,1400,7,
        20,0,0,1400,240,1,0,0,0,1401,1402,7,19,0,0,1402,1403,7,18,0,0,1403,
        1404,7,15,0,0,1404,1405,7,18,0,0,1405,1406,7,16,0,0,1406,1407,7,
        17,0,0,1407,1408,5,45,0,0,1408,1409,7,19,0,0,1409,1410,7,21,0,0,
        1410,1411,7,22,0,0,1411,1412,7,18,0,0,1412,1413,7,24,0,0,1413,242,
        1,0,0,0,1414,1415,7,21,0,0,1415,1416,7,20,0,0,1416,1417,7,23,0,0,
        1417,1418,7,37,0,0,1418,1419,7,21,0,0,1419,1420,7,18,0,0,1420,1421,
        5,45,0,0,1421,1422,7,26,0,0,1422,1423,7,18,0,0,1423,1424,7,16,0,
        0,1424,1425,7,36,0,0,1425,1426,7,23,0,0,1426,1427,7,20,0,0,1427,
        1428,7,35,0,0,1428,1429,7,24,0,0,1429,1430,5,45,0,0,1430,1431,7,
        20,0,0,1431,1432,7,16,0,0,1432,1433,7,33,0,0,1433,1434,7,18,0,0,
        1434,1435,7,24,0,0,1435,244,1,0,0,0,1436,1437,7,32,0,0,1437,1438,
        7,19,0,0,1438,1439,7,25,0,0,1439,1440,7,20,0,0,1440,1441,7,17,0,
        0,1441,1442,7,33,0,0,1442,1443,7,16,0,0,1443,1444,7,17,0,0,1444,
        1445,7,17,0,0,1445,1446,7,18,0,0,1446,1447,7,19,0,0,1447,246,1,0,
        0,0,1448,1449,7,17,0,0,1449,1450,7,25,0,0,1450,1451,7,31,0,0,1451,
        248,1,0,0,0,1452,1453,7,20,0,0,1453,1454,7,21,0,0,1454,1455,7,33,
        0,0,1455,1456,7,38,0,0,1456,1457,7,18,0,0,1457,1458,7,19,0,0,1458,
        1459,7,23,0,0,1459,1460,7,20,0,0,1460,1461,7,35,0,0,1461,250,1,0,
        0,0,1462,1463,7,31,0,0,1463,1464,7,25,0,0,1464,1465,7,33,0,0,1465,
        1466,7,15,0,0,1466,1467,7,16,0,0,1467,1468,7,19,0,0,1468,1469,7,
        18,0,0,1469,1470,5,45,0,0,1470,1471,7,20,0,0,1471,1472,7,21,0,0,
        1472,1473,7,33,0,0,1473,1474,7,38,0,0,1474,1475,7,18,0,0,1475,1476,
        7,19,0,0,1476,1477,7,23,0,0,1477,1478,7,20,0,0,1478,1479,7,35,0,
        0,1479,252,1,0,0,0,1480,1481,7,19,0,0,1481,1482,7,18,0,0,1482,1483,
        7,37,0,0,1483,1484,7,21,0,0,1484,1485,7,23,0,0,1485,1486,7,19,0,
        0,1486,1487,7,18,0,0,1487,1488,7,36,0,0,1488,254,1,0,0,0,1489,1490,
        7,25,0,0,1490,1491,7,15,0,0,1491,1492,7,17,0,0,1492,1493,7,23,0,
        0,1493,1494,7,25,0,0,1494,1495,7,20,0,0,1495,1496,7,16,0,0,1496,
        1497,7,22,0,0,1497,256,1,0,0,0,1498,1499,7,17,0,0,1499,1500,7,18,
        0,0,1500,1501,7,33,0,0,1501,1502,7,15,0,0,1502,1503,7,22,0,0,1503,
        1504,7,16,0,0,1504,1505,7,17,0,0,1505,1506,7,18,0,0,1506,1507,5,
        45,0,0,1507,1508,7,25,0,0,1508,1509,7,20,0,0,1509,1510,7,22,0,0,
        1510,1511,7,39,0,0,1511,258,1,0,0,0,1512,1513,7,18,0,0,1513,1514,
        7,22,0,0,1514,1515,7,18,0,0,1515,1516,7,33,0,0,1516,1517,7,18,0,
        0,1517,1518,7,20,0,0,1518,1519,7,17,0,0,1519,1520,7,24,0,0,1520,
        260,1,0,0,0,1521,1522,7,24,0,0,1522,1523,7,20,0,0,1523,1524,7,16,
        0,0,1524,1525,7,40,0,0,1525,1526,7,18,0,0,1526,1527,5,95,0,0,1527,
        1528,7,31,0,0,1528,1529,7,16,0,0,1529,1530,7,24,0,0,1530,1531,7,
        18,0,0,1531,262,1,0,0,0,1532,1533,7,40,0,0,1533,1534,7,18,0,0,1534,
        1535,7,38,0,0,1535,1536,7,16,0,0,1536,1537,7,38,0,0,1537,1538,5,
        45,0,0,1538,1539,7,31,0,0,1539,1540,7,16,0,0,1540,1541,7,24,0,0,
        1541,1542,7,18,0,0,1542,264,1,0,0,0,1543,1544,7,32,0,0,1544,1545,
        7,23,0,0,1545,1546,7,22,0,0,1546,1547,7,18,0,0,1547,1548,7,20,0,
        0,1548,1549,7,16,0,0,1549,1550,7,33,0,0,1550,1551,7,18,0,0,1551,
        266,1,0,0,0,1552,1553,7,24,0,0,1553,1554,7,18,0,0,1554,1555,7,33,
        0,0,1555,1556,7,34,0,0,1556,1557,7,18,0,0,1557,1558,7,19,0,0,1558,
        268,1,0,0,0,1559,1560,7,36,0,0,1560,1561,7,16,0,0,1561,1562,7,17,
        0,0,1562,1563,7,18,0,0,1563,270,1,0,0,0,1564,1565,7,33,0,0,1565,
        1566,7,23,0,0,1566,1567,7,20,0,0,1567,272,1,0,0,0,1568,1569,7,33,
        0,0,1569,1570,7,16,0,0,1570,1571,7,41,0,0,1571,274,1,0,0,0,1572,
        1573,7,16,0,0,1573,1574,7,24,0,0,1574,1575,7,31,0,0,1575,1576,7,
        18,0,0,1576,1577,7,20,0,0,1577,1578,7,36,0,0,1578,1579,7,23,0,0,
        1579,1580,7,20,0,0,1580,1581,7,35,0,0,1581,276,1,0,0,0,1582,1583,
        7,18,0,0,1583,1584,7,41,0,0,1584,1585,7,23,0,0,1585,1586,7,24,0,
        0,1586,1587,7,17,0,0,1587,1588,7,24,0,0,1588,278,1,0,0,0,1589,1590,
        7,20,0,0,1590,1591,7,25,0,0,1591,1592,7,20,0,0,1592,1593,5,45,0,
        0,1593,1594,7,18,0,0,1594,1595,7,33,0,0,1595,1596,7,15,0,0,1596,
        1597,7,17,0,0,1597,1598,7,39,0,0,1598,280,1,0,0,0,1599,1600,7,17,
        0,0,1600,1601,7,16,0,0,1601,1602,7,38,0,0,1602,1603,7,22,0,0,1603,
        1604,7,18,0,0,1604,282,1,0,0,0,1605,1606,7,22,0,0,1606,1607,7,23,
        0,0,1607,1608,7,24,0,0,1608,1609,7,17,0,0,1609,284,1,0,0,0,1610,
        1611,7,33,0,0,1611,1612,7,23,0,0,1612,1613,7,20,0,0,1613,1614,5,
        45,0,0,1614,1615,7,22,0,0,1615,1616,7,23,0,0,1616,1617,7,20,0,0,
        1617,1618,7,18,0,0,1618,1619,7,24,0,0,1619,286,1,0,0,0,1620,1621,
        7,33,0,0,1621,1622,7,16,0,0,1622,1623,7,41,0,0,1623,1624,5,45,0,
        0,1624,1625,7,22,0,0,1625,1626,7,23,0,0,1626,1627,7,20,0,0,1627,
        1628,7,18,0,0,1628,1629,7,24,0,0,1629,288,1,0,0,0,1630,1631,7,24,
        0,0,1631,1632,7,21,0,0,1632,1633,7,38,0,0,1633,1634,7,26,0,0,1634,
        1635,7,18,0,0,1635,1636,7,16,0,0,1636,1637,7,36,0,0,1637,1638,7,
        23,0,0,1638,1639,7,20,0,0,1639,1640,7,35,0,0,1640,1641,7,24,0,0,
        1641,290,1,0,0,0,1642,1643,7,36,0,0,1643,1644,7,23,0,0,1644,1645,
        7,24,0,0,1645,1646,7,16,0,0,1646,1647,7,22,0,0,1647,1648,7,22,0,
        0,1648,1649,7,25,0,0,1649,1650,7,42,0,0,1650,292,1,0,0,0,1651,1652,
        7,20,0,0,1652,1653,7,25,0,0,1653,1654,5,45,0,0,1654,1655,7,18,0,
        0,1655,1656,7,41,0,0,1656,1657,7,17,0,0,1657,1658,7,19,0,0,1658,
        1659,7,16,0,0,1659,294,1,0,0,0,1660,1661,7,24,0,0,1661,1662,7,16,
        0,0,1662,1663,7,33,0,0,1663,1664,7,18,0,0,1664,1665,5,45,0,0,1665,
        1666,7,22,0,0,1666,1667,7,18,0,0,1667,1668,7,34,0,0,1668,1669,7,
        18,0,0,1669,1670,7,22,0,0,1670,296,1,0,0,0,1671,1672,7,36,0,0,1672,
        1673,7,18,0,0,1673,1674,7,24,0,0,1674,1675,7,31,0,0,1675,1676,7,
        18,0,0,1676,1677,7,20,0,0,1677,1678,7,36,0,0,1678,1679,7,23,0,0,
        1679,1680,7,20,0,0,1680,1681,7,35,0,0,1681,298,1,0,0,0,1682,1683,
        7,32,0,0,1683,1684,7,23,0,0,1684,1685,7,19,0,0,1685,1686,7,24,0,
        0,1686,1687,7,17,0,0,1687,300,1,0,0,0,1688,1689,7,20,0,0,1689,1690,
        7,21,0,0,1690,1691,7,33,0,0,1691,1692,7,38,0,0,1692,1693,7,18,0,
        0,1693,1694,7,19,0,0,1694,302,1,0,0,0,1695,1696,7,36,0,0,1696,1697,
        7,18,0,0,1697,1698,7,15,0,0,1698,1699,7,17,0,0,1699,1700,7,26,0,
        0,1700,304,1,0,0,0,1701,1702,7,32,0,0,1702,1703,7,19,0,0,1703,1704,
        7,25,0,0,1704,1705,7,33,0,0,1705,306,1,0,0,0,1706,1707,7,25,0,0,
        1707,1708,7,33,0,0,1708,1709,7,23,0,0,1709,1710,7,17,0,0,1710,308,
        1,0,0,0,1711,1712,7,36,0,0,1712,1713,7,18,0,0,1713,1714,7,31,0,0,
        1714,1715,7,23,0,0,1715,1716,7,33,0,0,1716,1717,7,16,0,0,1717,1718,
        7,22,0,0,1718,310,1,0,0,0,1719,1720,7,36,0,0,1720,1721,7,25,0,0,
        1721,1722,7,17,0,0,1722,312,1,0,0,0,1723,1724,7,20,0,0,1724,1725,
        7,25,0,0,1725,1726,7,36,0,0,1726,1727,7,25,0,0,1727,1728,7,17,0,
        0,1728,314,1,0,0,0,1729,1730,7,31,0,0,1730,1731,7,25,0,0,1731,1732,
        7,20,0,0,1732,1733,7,36,0,0,1733,1734,7,23,0,0,1734,1735,7,17,0,
        0,1735,1736,7,23,0,0,1736,1737,7,25,0,0,1737,1738,7,20,0,0,1738,
        1739,7,16,0,0,1739,1740,7,22,0,0,1740,1741,5,58,0,0,1741,1742,1,
        0,0,0,1742,1743,6,146,45,0,1743,316,1,0,0,0,1744,1745,7,31,0,0,1745,
        1746,7,25,0,0,1746,1747,7,20,0,0,1747,1748,7,24,0,0,1748,1749,7,
        17,0,0,1749,1750,7,16,0,0,1750,1751,7,20,0,0,1751,1752,7,17,0,0,
        1752,1753,5,58,0,0,1753,1754,1,0,0,0,1754,1755,6,147,45,0,1755,318,
        1,0,0,0,1756,1757,7,24,0,0,1757,1758,7,31,0,0,1758,1759,7,26,0,0,
        1759,1760,7,18,0,0,1760,1761,7,33,0,0,1761,1762,7,18,0,0,1762,1763,
        5,58,0,0,1763,1764,1,0,0,0,1764,1765,6,148,46,0,1765,320,1,0,0,0,
        1766,1767,5,34,0,0,1767,1768,1,0,0,0,1768,1769,6,149,47,0,1769,322,
        1,0,0,0,1770,1772,7,3,0,0,1771,1770,1,0,0,0,1772,1773,1,0,0,0,1773,
        1771,1,0,0,0,1773,1774,1,0,0,0,1774,1775,1,0,0,0,1775,1776,6,150,
        38,0,1776,324,1,0,0,0,1777,1779,7,29,0,0,1778,1777,1,0,0,0,1779,
        1780,1,0,0,0,1780,1778,1,0,0,0,1780,1781,1,0,0,0,1781,1782,1,0,0,
        0,1782,1783,6,151,39,0,1783,326,1,0,0,0,1784,1786,7,30,0,0,1785,
        1784,1,0,0,0,1786,1787,1,0,0,0,1787,1785,1,0,0,0,1787,1788,1,0,0,
        0,1788,1789,1,0,0,0,1789,1790,6,152,40,0,1790,328,1,0,0,0,1791,1792,
        9,0,0,0,1792,1793,1,0,0,0,1793,1794,6,153,41,0,1794,330,1,0,0,0,
        1795,1797,8,43,0,0,1796,1795,1,0,0,0,1797,1798,1,0,0,0,1798,1796,
        1,0,0,0,1798,1799,1,0,0,0,1799,332,1,0,0,0,1800,1801,5,93,0,0,1801,
        1802,1,0,0,0,1802,1803,6,155,35,0,1803,1804,6,155,26,0,1804,334,
        1,0,0,0,1805,1807,7,44,0,0,1806,1805,1,0,0,0,1807,1808,1,0,0,0,1808,
        1806,1,0,0,0,1808,1809,1,0,0,0,1809,336,1,0,0,0,1810,1811,5,93,0,
        0,1811,1812,1,0,0,0,1812,1813,6,157,35,0,1813,1814,6,157,26,0,1814,
        338,1,0,0,0,1815,1816,9,0,0,0,1816,1817,1,0,0,0,1817,1818,6,158,
        41,0,1818,340,1,0,0,0,1819,1820,5,123,0,0,1820,1821,5,123,0,0,1821,
        342,1,0,0,0,1822,1823,5,125,0,0,1823,1824,5,125,0,0,1824,344,1,0,
        0,0,1825,1831,5,123,0,0,1826,1830,8,45,0,0,1827,1828,5,92,0,0,1828,
        1830,8,1,0,0,1829,1826,1,0,0,0,1829,1827,1,0,0,0,1830,1833,1,0,0,
        0,1831,1829,1,0,0,0,1831,1832,1,0,0,0,1832,1834,1,0,0,0,1833,1831,
        1,0,0,0,1834,1835,5,125,0,0,1835,346,1,0,0,0,1836,1837,5,123,0,0,
        1837,348,1,0,0,0,1838,1839,5,125,0,0,1839,350,1,0,0,0,1840,1841,
        5,92,0,0,1841,1842,8,1,0,0,1842,352,1,0,0,0,1843,1845,8,45,0,0,1844,
        1843,1,0,0,0,1845,1846,1,0,0,0,1846,1844,1,0,0,0,1846,1847,1,0,0,
        0,1847,354,1,0,0,0,1848,1849,5,34,0,0,1849,1850,1,0,0,0,1850,1851,
        6,166,26,0,1851,356,1,0,0,0,1852,1853,9,0,0,0,1853,358,1,0,0,0,1854,
        1855,5,60,0,0,1855,1856,5,33,0,0,1856,1857,5,45,0,0,1857,1858,5,
        45,0,0,1858,360,1,0,0,0,1859,1860,5,45,0,0,1860,1861,5,45,0,0,1861,
        1862,5,62,0,0,1862,362,1,0,0,0,1863,1865,5,96,0,0,1864,1863,1,0,
        0,0,1865,1866,1,0,0,0,1866,1864,1,0,0,0,1866,1867,1,0,0,0,1867,364,
        1,0,0,0,1868,1869,5,10,0,0,1869,1870,1,0,0,0,1870,1871,6,171,18,
        0,1871,366,1,0,0,0,1872,1874,8,46,0,0,1873,1872,1,0,0,0,1874,1875,
        1,0,0,0,1875,1873,1,0,0,0,1875,1876,1,0,0,0,1876,368,1,0,0,0,1877,
        1878,7,47,0,0,1878,370,1,0,0,0,1879,1880,7,33,0,0,1880,1881,7,36,
        0,0,1881,1882,5,45,0,0,1882,1883,7,17,0,0,1883,1884,7,18,0,0,1884,
        1885,7,33,0,0,1885,1886,7,15,0,0,1886,1887,7,22,0,0,1887,1888,7,
        16,0,0,1888,1889,7,17,0,0,1889,1890,7,18,0,0,1890,1891,5,45,0,0,
        1891,1892,7,22,0,0,1892,1893,7,23,0,0,1893,1894,7,20,0,0,1894,1895,
        7,17,0,0,1895,372,1,0,0,0,1896,1897,7,36,0,0,1897,1898,7,23,0,0,
        1898,1899,7,24,0,0,1899,1900,7,16,0,0,1900,1901,7,38,0,0,1901,1902,
        7,22,0,0,1902,1903,7,18,0,0,1903,374,1,0,0,0,1904,1905,7,36,0,0,
        1905,1906,7,23,0,0,1906,1907,7,24,0,0,1907,1908,7,16,0,0,1908,1909,
        7,38,0,0,1909,1910,7,22,0,0,1910,1911,7,18,0,0,1911,1912,5,45,0,
        0,1912,1913,7,22,0,0,1913,1914,7,23,0,0,1914,1915,7,20,0,0,1915,
        1916,7,18,0,0,1916,376,1,0,0,0,1917,1918,7,36,0,0,1918,1919,7,23,
        0,0,1919,1920,7,24,0,0,1920,1921,7,16,0,0,1921,1922,7,38,0,0,1922,
        1923,7,22,0,0,1923,1924,7,18,0,0,1924,1925,5,45,0,0,1925,1926,7,
        20,0,0,1926,1927,7,18,0,0,1927,1928,7,41,0,0,1928,1929,7,17,0,0,
        1929,1930,5,45,0,0,1930,1931,7,22,0,0,1931,1932,7,23,0,0,1932,1933,
        7,20,0,0,1933,1934,7,18,0,0,1934,378,1,0,0,0,1935,1936,7,36,0,0,
        1936,1937,7,23,0,0,1937,1938,7,24,0,0,1938,1939,7,16,0,0,1939,1940,
        7,38,0,0,1940,1941,7,22,0,0,1941,1942,7,18,0,0,1942,1943,5,45,0,
        0,1943,1944,7,32,0,0,1944,1945,7,23,0,0,1945,1946,7,22,0,0,1946,
        1947,7,18,0,0,1947,380,1,0,0,0,1948,1949,7,38,0,0,1949,1950,7,18,
        0,0,1950,1951,7,35,0,0,1951,1952,7,23,0,0,1952,1953,7,20,0,0,1953,
        382,1,0,0,0,1954,1955,7,18,0,0,1955,1956,7,20,0,0,1956,1957,7,36,
        0,0,1957,384,1,0,0,0,1958,1959,5,45,0,0,1959,1960,5,45,0,0,1960,
        1968,1,0,0,0,1961,1965,7,48,0,0,1962,1964,8,1,0,0,1963,1962,1,0,
        0,0,1964,1967,1,0,0,0,1965,1963,1,0,0,0,1965,1966,1,0,0,0,1966,1969,
        1,0,0,0,1967,1965,1,0,0,0,1968,1961,1,0,0,0,1968,1969,1,0,0,0,1969,
        386,1,0,0,0,1970,1971,5,44,0,0,1971,388,1,0,0,0,1972,1974,7,0,0,
        0,1973,1972,1,0,0,0,1974,1975,1,0,0,0,1975,1973,1,0,0,0,1975,1976,
        1,0,0,0,1976,1977,1,0,0,0,1977,1978,6,183,40,0,1978,390,1,0,0,0,
        1979,1981,8,49,0,0,1980,1979,1,0,0,0,1981,1982,1,0,0,0,1982,1980,
        1,0,0,0,1982,1983,1,0,0,0,1983,392,1,0,0,0,1984,1985,3,43,10,0,1985,
        394,1,0,0,0,1986,1987,3,39,8,0,1987,396,1,0,0,0,1988,1989,3,37,7,
        0,1989,1993,5,62,0,0,1990,1992,8,1,0,0,1991,1990,1,0,0,0,1992,1995,
        1,0,0,0,1993,1991,1,0,0,0,1993,1994,1,0,0,0,1994,1996,1,0,0,0,1995,
        1993,1,0,0,0,1996,1997,5,10,0,0,1997,398,1,0,0,0,1998,1999,3,37,
        7,0,1999,2000,5,60,0,0,2000,2001,5,33,0,0,2001,2002,5,45,0,0,2002,
        2003,5,45,0,0,2003,2007,1,0,0,0,2004,2006,8,1,0,0,2005,2004,1,0,
        0,0,2006,2009,1,0,0,0,2007,2005,1,0,0,0,2007,2008,1,0,0,0,2008,2010,
        1,0,0,0,2009,2007,1,0,0,0,2010,2011,5,10,0,0,2011,400,1,0,0,0,2012,
        2014,7,0,0,0,2013,2012,1,0,0,0,2014,2015,1,0,0,0,2015,2013,1,0,0,
        0,2015,2016,1,0,0,0,2016,2017,1,0,0,0,2017,2018,6,189,48,0,2018,
        402,1,0,0,0,2019,2020,7,2,0,0,2020,2021,1,0,0,0,2021,2022,6,190,
        49,0,2022,2023,6,190,50,0,2023,404,1,0,0,0,2024,2025,3,35,6,0,2025,
        2026,5,46,0,0,2026,2027,1,0,0,0,2027,2028,6,191,51,0,2028,2029,6,
        191,50,0,2029,406,1,0,0,0,2030,2031,8,1,0,0,2031,2032,1,0,0,0,2032,
        2033,6,192,52,0,2033,2034,6,192,53,0,2034,408,1,0,0,0,2035,2036,
        7,2,0,0,2036,2037,1,0,0,0,2037,2038,6,193,50,0,2038,410,1,0,0,0,
        2039,2040,3,35,6,0,2040,2041,5,46,0,0,2041,2042,1,0,0,0,2042,2043,
        6,194,50,0,2043,412,1,0,0,0,2044,2045,5,10,0,0,2045,2046,1,0,0,0,
        2046,2047,6,195,18,0,2047,2048,6,195,54,0,2048,414,1,0,0,0,2049,
        2050,8,1,0,0,2050,2051,1,0,0,0,2051,2052,6,196,52,0,2052,2053,6,
        196,53,0,2053,416,1,0,0,0,2054,2056,7,0,0,0,2055,2054,1,0,0,0,2056,
        2057,1,0,0,0,2057,2055,1,0,0,0,2057,2058,1,0,0,0,2058,2059,1,0,0,
        0,2059,2060,6,197,55,0,2060,418,1,0,0,0,2061,2062,5,10,0,0,2062,
        2063,1,0,0,0,2063,2064,6,198,18,0,2064,2065,6,198,54,0,2065,420,
        1,0,0,0,2066,2067,8,11,0,0,2067,2068,1,0,0,0,2068,2069,6,199,52,
        0,2069,2070,6,199,53,0,2070,422,1,0,0,0,2071,2073,8,1,0,0,2072,2071,
        1,0,0,0,2073,2074,1,0,0,0,2074,2072,1,0,0,0,2074,2075,1,0,0,0,2075,
        424,1,0,0,0,2076,2077,5,10,0,0,2077,2078,1,0,0,0,2078,2079,6,201,
        18,0,2079,2080,6,201,54,0,2080,426,1,0,0,0,2081,2082,5,91,0,0,2082,
        2083,7,50,0,0,2083,2085,5,93,0,0,2084,2086,7,0,0,0,2085,2084,1,0,
        0,0,2086,2087,1,0,0,0,2087,2085,1,0,0,0,2087,2088,1,0,0,0,2088,428,
        1,0,0,0,2089,2090,5,91,0,0,2090,2091,7,50,0,0,2091,2092,5,93,0,0,
        2092,2093,5,10,0,0,2093,2094,1,0,0,0,2094,2095,6,203,54,0,2095,430,
        1,0,0,0,2096,2097,5,92,0,0,2097,2098,8,1,0,0,2098,432,1,0,0,0,2099,
        2100,5,92,0,0,2100,434,1,0,0,0,2101,2103,5,96,0,0,2102,2101,1,0,
        0,0,2103,2104,1,0,0,0,2104,2102,1,0,0,0,2104,2105,1,0,0,0,2105,436,
        1,0,0,0,2106,2107,5,33,0,0,2107,2108,5,91,0,0,2108,438,1,0,0,0,2109,
        2110,5,60,0,0,2110,2111,7,16,0,0,2111,440,1,0,0,0,2112,2113,5,91,
        0,0,2113,442,1,0,0,0,2114,2115,5,93,0,0,2115,444,1,0,0,0,2116,2117,
        5,40,0,0,2117,446,1,0,0,0,2118,2119,5,41,0,0,2119,448,1,0,0,0,2120,
        2121,5,60,0,0,2121,450,1,0,0,0,2122,2123,5,62,0,0,2123,452,1,0,0,
        0,2124,2125,5,33,0,0,2125,454,1,0,0,0,2126,2128,7,0,0,0,2127,2126,
        1,0,0,0,2128,2129,1,0,0,0,2129,2127,1,0,0,0,2129,2130,1,0,0,0,2130,
        456,1,0,0,0,2131,2133,8,51,0,0,2132,2131,1,0,0,0,2133,2134,1,0,0,
        0,2134,2132,1,0,0,0,2134,2135,1,0,0,0,2135,458,1,0,0,0,2136,2137,
        5,10,0,0,2137,2138,1,0,0,0,2138,2139,6,218,18,0,2139,2140,6,218,
        54,0,2140,460,1,0,0,0,132,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,
        16,17,18,19,20,21,22,464,466,468,472,475,478,481,484,489,499,505,
        516,522,528,535,542,550,557,562,567,574,577,580,583,586,589,592,
        595,600,602,604,611,618,624,630,637,643,649,656,662,664,669,677,
        688,698,706,715,717,726,728,739,741,744,755,817,829,840,847,855,
        862,874,883,913,924,931,942,959,1017,1034,1040,1056,1068,1074,1090,
        1137,1147,1164,1194,1201,1208,1215,1222,1228,1233,1244,1246,1773,
        1780,1787,1798,1808,1829,1831,1846,1866,1875,1965,1968,1975,1982,
        1993,2007,2015,2057,2074,2087,2104,2129,2134,56,2,1,0,7,11,0,2,6,
        0,5,10,0,1,17,0,7,12,0,2,8,0,1,18,1,2,9,0,7,16,0,7,29,0,7,17,0,7,
        18,0,7,19,0,7,20,0,2,7,0,2,3,0,2,2,0,7,1,0,7,22,0,2,4,0,7,24,0,5,
        5,0,7,26,0,7,23,0,7,25,0,4,0,0,1,49,2,1,50,3,7,21,0,7,15,0,7,13,
        0,7,14,0,5,11,0,7,2,0,7,3,0,7,4,0,7,5,0,7,9,0,7,10,0,7,7,0,7,8,0,
        7,27,0,7,28,0,7,6,0,5,13,0,5,14,0,5,15,0,2,19,0,7,136,0,2,20,0,7,
        137,0,7,139,0,2,21,0,2,18,0,2,22,0
    ];

    private static __ATN: antlr.ATN;
    public static get _ATN(): antlr.ATN {
        if (!MdTemplateLexer.__ATN) {
            MdTemplateLexer.__ATN = new antlr.ATNDeserializer().deserialize(MdTemplateLexer._serializedATN);
        }

        return MdTemplateLexer.__ATN;
    }


    private static readonly vocabulary = new antlr.Vocabulary(MdTemplateLexer.literalNames, MdTemplateLexer.symbolicNames, []);

    public override get vocabulary(): antlr.Vocabulary {
        return MdTemplateLexer.vocabulary;
    }

    private static readonly decisionsToDFA = MdTemplateLexer._ATN.decisionToState.map( (ds: antlr.DecisionState, index: number) => new antlr.DFA(ds, index) );
}