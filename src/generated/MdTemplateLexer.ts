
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
    public static readonly REQUIRED = 68;
    public static readonly OPTIONAL = 69;
    public static readonly TEMPLATE_ONLY = 70;
    public static readonly ELEMENTS = 71;
    public static readonly SNAKE_CASE = 72;
    public static readonly KEBAB_CASE = 73;
    public static readonly FILENAME = 74;
    public static readonly SEMVER = 75;
    public static readonly DATE = 76;
    public static readonly MIN = 77;
    public static readonly MAX = 78;
    public static readonly ASCENDING = 79;
    public static readonly EXISTS = 80;
    public static readonly NON_EMPTY = 81;
    public static readonly TABLE = 82;
    public static readonly LIST = 83;
    public static readonly MIN_LINES = 84;
    public static readonly MAX_LINES = 85;
    public static readonly SUBHEADINGS = 86;
    public static readonly DISALLOW = 87;
    public static readonly NO_EXTRA = 88;
    public static readonly SAME_LEVEL = 89;
    public static readonly DESCENDING = 90;
    public static readonly FIRST = 91;
    public static readonly NUMBER_WORD = 92;
    public static readonly DEPTH = 93;
    public static readonly FROM = 94;
    public static readonly CONDITIONAL_ARG = 95;
    public static readonly CONSTANT_ARG = 96;
    public static readonly SCHEME_ARG = 97;
    public static readonly PATTERN_QUOTE = 98;
    public static readonly FREE_TEXT = 99;
    public static readonly SCHEME_TEXT = 100;
    public static readonly PAT_LBRACE2 = 101;
    public static readonly PAT_RBRACE2 = 102;
    public static readonly PAT_PLACEHOLDER = 103;
    public static readonly PAT_LBRACE = 104;
    public static readonly PAT_RBRACE = 105;
    public static readonly PAT_ESCAPE = 106;
    public static readonly PAT_TEXT = 107;
    public static readonly PAT_END = 108;
    public static readonly PAT_STRAY = 109;
    public static readonly SCAN_OPEN = 110;
    public static readonly SCAN_CLOSE = 111;
    public static readonly SCAN_TICKS = 112;
    public static readonly SCAN_TEXT = 113;
    public static readonly SCAN_CHAR = 114;
    public static readonly DIR_KEYWORD = 115;
    public static readonly DIR_DISABLE = 116;
    public static readonly DIR_DISABLE_LINE = 117;
    public static readonly DIR_DISABLE_NEXT_LINE = 118;
    public static readonly DIR_DISABLE_FILE = 119;
    public static readonly DIR_BEGIN = 120;
    public static readonly DIR_END = 121;
    public static readonly DIR_REASON = 122;
    public static readonly DIR_COMMA = 123;
    public static readonly DIR_WORD = 124;
    public static readonly LIST_BLANK = 125;
    public static readonly LIST_BREAK = 126;
    public static readonly LIST_QUOTE = 127;
    public static readonly LIST_COMMENT = 128;
    public static readonly LIST_INDENT = 129;
    public static readonly LIST_BULLET = 130;
    public static readonly LIST_ORDINAL = 131;
    public static readonly LIST_SPACE = 132;
    public static readonly LIST_TEXT = 133;
    public static readonly LINK_TASK = 134;
    public static readonly LINK_TASK_LAST = 135;
    public static readonly LINK_ESCAPE = 136;
    public static readonly LINK_BACKSLASH = 137;
    public static readonly LINK_TICKS = 138;
    public static readonly LINK_IMAGE = 139;
    public static readonly LINK_HTML_A = 140;
    public static readonly LINK_LBRACK = 141;
    public static readonly LINK_RBRACK = 142;
    public static readonly LINK_LPAREN = 143;
    public static readonly LINK_RPAREN = 144;
    public static readonly LINK_ANGLE = 145;
    public static readonly LINK_GT = 146;
    public static readonly LINK_BANG = 147;
    public static readonly LINK_WS = 148;
    public static readonly LINK_TEXT = 149;
    public static readonly FB_NL = 150;
    public static readonly T_LBRACK = 151;
    public static readonly T_RBRACK = 152;
    public static readonly T_COLON = 153;
    public static readonly T_DASH = 154;
    public static readonly Q_STRAY = 155;
    public static readonly Q_CLOSE = 156;
    public static readonly S_DOT = 157;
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
        "'unique-headings-names'", "'frontmatter'", "'toc'", "'required'", 
        "'optional'", "'template-only'", "'elements'", "'snake_case'", "'kebab-case'", 
        "'filename'", "'semver'", "'date'", "'min'", "'max'", "'ascending'", 
        "'exists'", "'non-empty'", "'table'", "'list'", "'min-lines'", "'max-lines'", 
        "'subheadings'", "'disallow'", "'no-extra'", "'same-level'", "'descending'", 
        "'first'", "'number'", "'depth'", "'from'", "'conditional:'", "'constant:'", 
        "'scheme:'", null, null, null, "'{{'", "'}}'", null, "'{'", "'}'", 
        null, null, null, null, "'<!--'", "'-->'", null, null, null, "'md-template-lint'", 
        "'disable'", "'disable-line'", "'disable-next-line'", "'disable-file'", 
        "'begin'", "'end'", null, "','", null, null, null, null, null, null, 
        null, null, null, null, null, null, null, null, null, "'!['", "'<a'", 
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
        "TOC", "REQUIRED", "OPTIONAL", "TEMPLATE_ONLY", "ELEMENTS", "SNAKE_CASE", 
        "KEBAB_CASE", "FILENAME", "SEMVER", "DATE", "MIN", "MAX", "ASCENDING", 
        "EXISTS", "NON_EMPTY", "TABLE", "LIST", "MIN_LINES", "MAX_LINES", 
        "SUBHEADINGS", "DISALLOW", "NO_EXTRA", "SAME_LEVEL", "DESCENDING", 
        "FIRST", "NUMBER_WORD", "DEPTH", "FROM", "CONDITIONAL_ARG", "CONSTANT_ARG", 
        "SCHEME_ARG", "PATTERN_QUOTE", "FREE_TEXT", "SCHEME_TEXT", "PAT_LBRACE2", 
        "PAT_RBRACE2", "PAT_PLACEHOLDER", "PAT_LBRACE", "PAT_RBRACE", "PAT_ESCAPE", 
        "PAT_TEXT", "PAT_END", "PAT_STRAY", "SCAN_OPEN", "SCAN_CLOSE", "SCAN_TICKS", 
        "SCAN_TEXT", "SCAN_CHAR", "DIR_KEYWORD", "DIR_DISABLE", "DIR_DISABLE_LINE", 
        "DIR_DISABLE_NEXT_LINE", "DIR_DISABLE_FILE", "DIR_BEGIN", "DIR_END", 
        "DIR_REASON", "DIR_COMMA", "DIR_WORD", "LIST_BLANK", "LIST_BREAK", 
        "LIST_QUOTE", "LIST_COMMENT", "LIST_INDENT", "LIST_BULLET", "LIST_ORDINAL", 
        "LIST_SPACE", "LIST_TEXT", "LINK_TASK", "LINK_TASK_LAST", "LINK_ESCAPE", 
        "LINK_BACKSLASH", "LINK_TICKS", "LINK_IMAGE", "LINK_HTML_A", "LINK_LBRACK", 
        "LINK_RBRACK", "LINK_LPAREN", "LINK_RPAREN", "LINK_ANGLE", "LINK_GT", 
        "LINK_BANG", "LINK_WS", "LINK_TEXT", "FB_NL", "T_LBRACK", "T_RBRACK", 
        "T_COLON", "T_DASH", "Q_STRAY", "Q_CLOSE", "S_DOT"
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
        "REPEAT_RULES", "UNIQUE_HEADINGS_NAMES", "FRONTMATTER", "TOC", "REQUIRED", 
        "OPTIONAL", "TEMPLATE_ONLY", "ELEMENTS", "SNAKE_CASE", "KEBAB_CASE", 
        "FILENAME", "SEMVER", "DATE", "MIN", "MAX", "ASCENDING", "EXISTS", 
        "NON_EMPTY", "TABLE", "LIST", "MIN_LINES", "MAX_LINES", "SUBHEADINGS", 
        "DISALLOW", "NO_EXTRA", "SAME_LEVEL", "DESCENDING", "FIRST", "NUMBER_WORD", 
        "DEPTH", "FROM", "CONDITIONAL_ARG", "CONSTANT_ARG", "SCHEME_ARG", 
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
        4,0,157,2078,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,-1,6,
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
        7,209,2,210,7,210,2,211,7,211,2,212,7,212,1,0,1,0,1,0,3,0,453,8,
        0,3,0,455,8,0,3,0,457,8,0,1,1,1,1,3,1,461,8,1,1,1,3,1,464,8,1,1,
        1,3,1,467,8,1,1,1,3,1,470,8,1,1,1,3,1,473,8,1,1,1,4,1,476,8,1,11,
        1,12,1,477,1,2,1,2,1,2,1,2,1,2,1,2,5,2,486,8,2,10,2,12,2,489,9,2,
        1,2,5,2,492,8,2,10,2,12,2,495,9,2,1,3,1,3,1,3,1,3,1,3,1,3,5,3,503,
        8,3,10,3,12,3,506,9,3,1,3,5,3,509,8,3,10,3,12,3,512,9,3,1,4,5,4,
        515,8,4,10,4,12,4,518,9,4,1,4,1,4,5,4,522,8,4,10,4,12,4,525,9,4,
        1,4,1,4,5,4,529,8,4,10,4,12,4,532,9,4,1,4,1,4,1,5,5,5,537,8,5,10,
        5,12,5,540,9,5,1,5,1,5,1,5,1,5,3,5,546,8,5,1,5,4,5,549,8,5,11,5,
        12,5,550,1,5,5,5,554,8,5,10,5,12,5,557,9,5,1,5,1,5,1,6,1,6,3,6,563,
        8,6,1,6,3,6,566,8,6,1,6,3,6,569,8,6,1,6,3,6,572,8,6,1,6,3,6,575,
        8,6,1,6,3,6,578,8,6,1,6,3,6,581,8,6,1,6,3,6,584,8,6,1,7,1,7,1,7,
        3,7,589,8,7,3,7,591,8,7,3,7,593,8,7,1,8,1,8,1,8,5,8,598,8,8,10,8,
        12,8,601,9,8,1,8,1,8,5,8,605,8,8,10,8,12,8,608,9,8,1,8,4,8,611,8,
        8,11,8,12,8,612,1,8,1,8,5,8,617,8,8,10,8,12,8,620,9,8,1,8,1,8,5,
        8,624,8,8,10,8,12,8,627,9,8,1,8,4,8,630,8,8,11,8,12,8,631,1,8,1,
        8,5,8,636,8,8,10,8,12,8,639,9,8,1,8,1,8,5,8,643,8,8,10,8,12,8,646,
        9,8,1,8,4,8,649,8,8,11,8,12,8,650,3,8,653,8,8,1,8,5,8,656,8,8,10,
        8,12,8,659,9,8,1,8,1,8,1,9,5,9,664,8,9,10,9,12,9,667,9,9,1,9,1,9,
        1,9,1,9,1,9,1,9,5,9,675,8,9,10,9,12,9,678,9,9,1,9,1,9,1,9,1,9,1,
        9,5,9,685,8,9,10,9,12,9,688,9,9,1,9,1,9,1,10,5,10,693,8,10,10,10,
        12,10,696,9,10,1,10,1,10,1,11,1,11,1,11,1,11,5,11,704,8,11,10,11,
        12,11,707,9,11,1,11,1,11,1,12,1,12,1,12,1,12,5,12,715,8,12,10,12,
        12,12,718,9,12,1,12,1,12,1,13,1,13,1,13,1,13,1,13,1,13,5,13,728,
        8,13,10,13,12,13,731,9,13,3,13,733,8,13,1,14,1,14,1,15,1,15,1,15,
        1,15,1,15,5,15,742,8,15,10,15,12,15,745,9,15,1,15,1,15,1,15,1,15,
        1,16,1,16,1,16,1,16,1,16,1,16,1,17,1,17,1,17,1,17,1,17,1,17,1,18,
        1,18,1,18,1,18,1,18,1,18,1,19,1,19,1,19,1,19,1,19,1,20,1,20,1,20,
        1,20,1,20,1,21,1,21,1,21,1,21,1,21,1,22,1,22,1,22,1,22,1,22,1,23,
        1,23,1,23,1,23,1,23,1,24,1,24,1,24,1,24,1,24,1,25,1,25,1,25,1,25,
        1,25,5,25,804,8,25,10,25,12,25,807,9,25,1,25,1,25,1,25,1,25,1,26,
        1,26,1,27,5,27,816,8,27,10,27,12,27,819,9,27,1,27,1,27,1,27,1,27,
        1,28,1,28,5,28,827,8,28,10,28,12,28,830,9,28,1,28,1,28,4,28,834,
        8,28,11,28,12,28,835,1,28,1,28,1,29,1,29,5,29,842,8,29,10,29,12,
        29,845,9,29,1,29,1,29,5,29,849,8,29,10,29,12,29,852,9,29,1,29,1,
        29,1,30,1,30,1,30,1,30,1,31,4,31,861,8,31,11,31,12,31,862,1,32,1,
        32,1,32,1,32,1,32,1,33,1,33,3,33,872,8,33,1,33,1,33,1,33,1,34,1,
        34,1,34,1,34,1,34,1,34,1,35,1,35,1,35,1,35,1,35,1,35,1,36,1,36,1,
        36,1,36,1,36,1,37,1,37,1,37,1,37,1,37,1,38,4,38,900,8,38,11,38,12,
        38,901,1,38,1,38,1,38,1,38,1,38,1,38,1,39,4,39,911,8,39,11,39,12,
        39,912,1,39,1,39,1,40,4,40,918,8,40,11,40,12,40,919,1,40,1,40,1,
        41,1,41,1,41,1,41,1,41,1,42,1,42,3,42,931,8,42,1,42,1,42,1,43,1,
        43,1,43,1,43,1,43,1,44,1,44,1,44,1,44,1,44,1,45,4,45,946,8,45,11,
        45,12,45,947,1,45,1,45,1,46,1,46,1,46,1,46,1,47,1,47,1,47,1,47,1,
        47,1,48,1,48,1,48,1,48,1,48,1,49,1,49,1,49,1,49,1,49,1,49,1,50,1,
        50,1,50,1,50,1,50,1,50,1,51,1,51,1,51,1,51,1,52,1,52,1,52,1,52,1,
        53,1,53,1,53,1,53,1,54,1,54,1,54,1,54,1,55,1,55,1,55,1,55,1,56,1,
        56,1,56,1,56,1,56,1,57,4,57,1004,8,57,11,57,12,57,1005,1,57,1,57,
        1,58,1,58,1,58,1,58,1,58,1,59,1,59,1,59,1,59,1,59,1,59,5,59,1021,
        8,59,10,59,12,59,1024,9,59,1,59,5,59,1027,8,59,10,59,12,59,1030,
        9,59,1,59,1,59,1,59,1,59,1,59,1,59,1,60,1,60,1,60,1,60,1,61,4,61,
        1043,8,61,11,61,12,61,1044,1,61,1,61,1,62,1,62,1,62,1,62,1,62,1,
        62,5,62,1055,8,62,10,62,12,62,1058,9,62,1,62,5,62,1061,8,62,10,62,
        12,62,1064,9,62,1,62,1,62,1,62,1,62,1,62,1,62,1,63,1,63,1,63,1,63,
        1,64,4,64,1077,8,64,11,64,12,64,1078,1,64,1,64,1,65,1,65,1,65,1,
        65,1,65,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,
        66,1,66,1,66,1,67,1,67,1,67,1,67,1,68,1,68,1,68,1,68,1,69,1,69,1,
        69,1,69,1,70,1,70,1,70,1,70,1,71,1,71,1,71,1,71,1,71,1,71,5,71,1124,
        8,71,10,71,12,71,1127,9,71,1,71,1,71,1,71,1,71,1,72,5,72,1134,8,
        72,10,72,12,72,1137,9,72,1,72,1,72,1,72,1,72,1,72,1,72,1,72,1,72,
        1,72,1,72,1,72,1,72,5,72,1151,8,72,10,72,12,72,1154,9,72,1,73,1,
        73,1,73,1,73,1,73,1,74,1,74,1,74,1,74,1,75,1,75,1,75,1,75,1,76,1,
        76,1,76,1,76,1,76,1,77,1,77,1,77,1,77,1,77,1,78,1,78,4,78,1181,8,
        78,11,78,12,78,1182,1,78,1,78,1,79,4,79,1188,8,79,11,79,12,79,1189,
        1,79,1,79,1,80,4,80,1195,8,80,11,80,12,80,1196,1,80,1,80,1,81,5,
        81,1202,8,81,10,81,12,81,1205,9,81,1,81,1,81,5,81,1209,8,81,10,81,
        12,81,1212,9,81,1,82,4,82,1215,8,82,11,82,12,82,1216,1,83,4,83,1220,
        8,83,11,83,12,83,1221,1,83,1,83,1,84,1,84,1,84,1,84,1,85,1,85,1,
        85,4,85,1233,8,85,11,85,12,85,1234,1,85,1,85,1,86,1,86,1,86,1,86,
        1,87,1,87,1,87,1,87,1,87,1,88,1,88,1,88,1,88,1,88,1,88,1,89,1,89,
        1,89,1,89,1,90,1,90,1,90,1,90,1,91,1,91,1,91,1,91,1,92,1,92,1,92,
        1,92,1,93,1,93,1,93,1,93,1,94,1,94,1,94,1,94,1,94,1,94,1,94,1,94,
        1,94,1,94,1,94,1,95,1,95,1,95,1,95,1,95,1,95,1,95,1,95,1,95,1,95,
        1,95,1,96,1,96,1,96,1,96,1,96,1,96,1,96,1,96,1,96,1,96,1,97,1,97,
        1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,97,1,98,1,98,1,98,1,98,
        1,98,1,98,1,98,1,98,1,98,1,99,1,99,1,99,1,99,1,99,1,100,1,100,1,
        100,1,100,1,100,1,100,1,100,1,100,1,100,1,101,1,101,1,101,1,101,
        1,101,1,101,1,101,1,102,1,102,1,102,1,102,1,102,1,102,1,103,1,103,
        1,103,1,103,1,103,1,103,1,104,1,104,1,104,1,104,1,104,1,104,1,105,
        1,105,1,105,1,105,1,105,1,105,1,106,1,106,1,106,1,107,1,107,1,107,
        1,107,1,107,1,107,1,107,1,107,1,108,1,108,1,108,1,108,1,108,1,108,
        1,108,1,108,1,109,1,109,1,109,1,109,1,109,1,109,1,109,1,109,1,109,
        1,109,1,109,1,109,1,109,1,110,1,110,1,110,1,110,1,110,1,110,1,110,
        1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,1,110,
        1,110,1,110,1,110,1,110,1,111,1,111,1,111,1,111,1,111,1,111,1,111,
        1,111,1,111,1,111,1,111,1,111,1,112,1,112,1,112,1,112,1,113,1,113,
        1,113,1,113,1,113,1,113,1,113,1,113,1,113,1,114,1,114,1,114,1,114,
        1,114,1,114,1,114,1,114,1,114,1,115,1,115,1,115,1,115,1,115,1,115,
        1,115,1,115,1,115,1,115,1,115,1,115,1,115,1,115,1,116,1,116,1,116,
        1,116,1,116,1,116,1,116,1,116,1,116,1,117,1,117,1,117,1,117,1,117,
        1,117,1,117,1,117,1,117,1,117,1,117,1,118,1,118,1,118,1,118,1,118,
        1,118,1,118,1,118,1,118,1,118,1,118,1,119,1,119,1,119,1,119,1,119,
        1,119,1,119,1,119,1,119,1,120,1,120,1,120,1,120,1,120,1,120,1,120,
        1,121,1,121,1,121,1,121,1,121,1,122,1,122,1,122,1,122,1,123,1,123,
        1,123,1,123,1,124,1,124,1,124,1,124,1,124,1,124,1,124,1,124,1,124,
        1,124,1,125,1,125,1,125,1,125,1,125,1,125,1,125,1,126,1,126,1,126,
        1,126,1,126,1,126,1,126,1,126,1,126,1,126,1,127,1,127,1,127,1,127,
        1,127,1,127,1,128,1,128,1,128,1,128,1,128,1,129,1,129,1,129,1,129,
        1,129,1,129,1,129,1,129,1,129,1,129,1,130,1,130,1,130,1,130,1,130,
        1,130,1,130,1,130,1,130,1,130,1,131,1,131,1,131,1,131,1,131,1,131,
        1,131,1,131,1,131,1,131,1,131,1,131,1,132,1,132,1,132,1,132,1,132,
        1,132,1,132,1,132,1,132,1,133,1,133,1,133,1,133,1,133,1,133,1,133,
        1,133,1,133,1,134,1,134,1,134,1,134,1,134,1,134,1,134,1,134,1,134,
        1,134,1,134,1,135,1,135,1,135,1,135,1,135,1,135,1,135,1,135,1,135,
        1,135,1,135,1,136,1,136,1,136,1,136,1,136,1,136,1,137,1,137,1,137,
        1,137,1,137,1,137,1,137,1,138,1,138,1,138,1,138,1,138,1,138,1,139,
        1,139,1,139,1,139,1,139,1,140,1,140,1,140,1,140,1,140,1,140,1,140,
        1,140,1,140,1,140,1,140,1,140,1,140,1,140,1,140,1,141,1,141,1,141,
        1,141,1,141,1,141,1,141,1,141,1,141,1,141,1,141,1,141,1,142,1,142,
        1,142,1,142,1,142,1,142,1,142,1,142,1,142,1,142,1,143,1,143,1,143,
        1,143,1,144,4,144,1709,8,144,11,144,12,144,1710,1,144,1,144,1,145,
        4,145,1716,8,145,11,145,12,145,1717,1,145,1,145,1,146,4,146,1723,
        8,146,11,146,12,146,1724,1,146,1,146,1,147,1,147,1,147,1,147,1,148,
        4,148,1734,8,148,11,148,12,148,1735,1,149,1,149,1,149,1,149,1,149,
        1,150,4,150,1744,8,150,11,150,12,150,1745,1,151,1,151,1,151,1,151,
        1,151,1,152,1,152,1,152,1,152,1,153,1,153,1,153,1,154,1,154,1,154,
        1,155,1,155,1,155,1,155,5,155,1767,8,155,10,155,12,155,1770,9,155,
        1,155,1,155,1,156,1,156,1,157,1,157,1,158,1,158,1,158,1,159,4,159,
        1782,8,159,11,159,12,159,1783,1,160,1,160,1,160,1,160,1,161,1,161,
        1,162,1,162,1,162,1,162,1,162,1,163,1,163,1,163,1,163,1,164,4,164,
        1802,8,164,11,164,12,164,1803,1,165,1,165,1,165,1,165,1,166,4,166,
        1811,8,166,11,166,12,166,1812,1,167,1,167,1,168,1,168,1,168,1,168,
        1,168,1,168,1,168,1,168,1,168,1,168,1,168,1,168,1,168,1,168,1,168,
        1,168,1,168,1,169,1,169,1,169,1,169,1,169,1,169,1,169,1,169,1,170,
        1,170,1,170,1,170,1,170,1,170,1,170,1,170,1,170,1,170,1,170,1,170,
        1,170,1,171,1,171,1,171,1,171,1,171,1,171,1,171,1,171,1,171,1,171,
        1,171,1,171,1,171,1,171,1,171,1,171,1,171,1,171,1,172,1,172,1,172,
        1,172,1,172,1,172,1,172,1,172,1,172,1,172,1,172,1,172,1,172,1,173,
        1,173,1,173,1,173,1,173,1,173,1,174,1,174,1,174,1,174,1,175,1,175,
        1,175,1,175,1,175,5,175,1901,8,175,10,175,12,175,1904,9,175,3,175,
        1906,8,175,1,176,1,176,1,177,4,177,1911,8,177,11,177,12,177,1912,
        1,177,1,177,1,178,4,178,1918,8,178,11,178,12,178,1919,1,179,1,179,
        1,180,1,180,1,181,1,181,1,181,5,181,1929,8,181,10,181,12,181,1932,
        9,181,1,181,1,181,1,182,1,182,1,182,1,182,1,182,1,182,1,182,5,182,
        1943,8,182,10,182,12,182,1946,9,182,1,182,1,182,1,183,4,183,1951,
        8,183,11,183,12,183,1952,1,183,1,183,1,184,1,184,1,184,1,184,1,184,
        1,185,1,185,1,185,1,185,1,185,1,185,1,186,1,186,1,186,1,186,1,186,
        1,187,1,187,1,187,1,187,1,188,1,188,1,188,1,188,1,188,1,189,1,189,
        1,189,1,189,1,189,1,190,1,190,1,190,1,190,1,190,1,191,4,191,1993,
        8,191,11,191,12,191,1994,1,191,1,191,1,192,1,192,1,192,1,192,1,192,
        1,193,1,193,1,193,1,193,1,193,1,194,4,194,2010,8,194,11,194,12,194,
        2011,1,195,1,195,1,195,1,195,1,195,1,196,1,196,1,196,1,196,4,196,
        2023,8,196,11,196,12,196,2024,1,197,1,197,1,197,1,197,1,197,1,197,
        1,197,1,198,1,198,1,198,1,199,1,199,1,200,4,200,2040,8,200,11,200,
        12,200,2041,1,201,1,201,1,201,1,202,1,202,1,202,1,203,1,203,1,204,
        1,204,1,205,1,205,1,206,1,206,1,207,1,207,1,208,1,208,1,209,1,209,
        1,210,4,210,2065,8,210,11,210,12,210,2066,1,211,4,211,2070,8,211,
        11,211,12,211,2071,1,212,1,212,1,212,1,212,1,212,0,0,213,23,0,25,
        0,27,0,29,0,31,0,33,0,35,0,37,0,39,0,41,0,43,0,45,0,47,0,49,0,51,
        0,53,30,55,0,57,0,59,0,61,0,63,0,65,0,67,0,69,0,71,0,73,31,75,32,
        77,33,79,34,81,35,83,36,85,37,87,0,89,0,91,0,93,0,95,0,97,0,99,0,
        101,0,103,0,105,0,107,0,109,0,111,0,113,0,115,0,117,0,119,0,121,
        0,123,0,125,0,127,0,129,0,131,0,133,0,135,0,137,0,139,0,141,0,143,
        150,145,0,147,0,149,0,151,0,153,0,155,38,157,151,159,152,161,153,
        163,154,165,39,167,40,169,41,171,42,173,43,175,44,177,45,179,46,
        181,0,183,0,185,47,187,48,189,0,191,0,193,0,195,155,197,156,199,
        0,201,0,203,0,205,0,207,0,209,157,211,49,213,50,215,51,217,52,219,
        53,221,54,223,55,225,56,227,57,229,58,231,59,233,60,235,61,237,62,
        239,63,241,64,243,65,245,66,247,67,249,68,251,69,253,70,255,71,257,
        72,259,73,261,74,263,75,265,76,267,77,269,78,271,79,273,80,275,81,
        277,82,279,83,281,84,283,85,285,86,287,87,289,88,291,89,293,90,295,
        91,297,92,299,93,301,94,303,95,305,96,307,97,309,98,311,0,313,0,
        315,0,317,0,319,99,321,0,323,100,325,0,327,0,329,101,331,102,333,
        103,335,104,337,105,339,106,341,107,343,108,345,109,347,110,349,
        111,351,112,353,0,355,113,357,114,359,115,361,116,363,117,365,118,
        367,119,369,120,371,121,373,122,375,123,377,0,379,124,381,125,383,
        126,385,127,387,128,389,129,391,0,393,0,395,0,397,130,399,131,401,
        0,403,0,405,132,407,0,409,0,411,133,413,0,415,134,417,135,419,136,
        421,137,423,138,425,139,427,140,429,141,431,142,433,143,435,144,
        437,145,439,146,441,147,443,148,445,149,447,0,23,0,1,2,3,4,5,6,7,
        8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,52,2,0,9,9,32,32,1,0,
        10,10,2,0,42,43,45,45,1,0,48,57,3,0,10,10,34,34,92,92,2,0,10,10,
        39,39,8,0,9,10,32,32,34,35,39,39,45,45,58,58,91,91,123,123,2,0,10,
        10,58,58,3,0,9,10,32,32,58,58,771,0,48,57,65,90,95,95,97,122,170,
        170,178,179,181,181,185,186,188,190,192,214,216,246,248,705,710,
        721,736,740,748,748,750,750,880,884,886,887,890,893,895,895,902,
        902,904,906,908,908,910,929,931,1013,1015,1153,1162,1327,1329,1366,
        1369,1369,1376,1416,1488,1514,1519,1522,1568,1610,1632,1641,1646,
        1647,1649,1747,1749,1749,1765,1766,1774,1788,1791,1791,1808,1808,
        1810,1839,1869,1957,1969,1969,1984,2026,2036,2037,2042,2042,2048,
        2069,2074,2074,2084,2084,2088,2088,2112,2136,2144,2154,2160,2183,
        2185,2190,2208,2249,2308,2361,2365,2365,2384,2384,2392,2401,2406,
        2415,2417,2432,2437,2444,2447,2448,2451,2472,2474,2480,2482,2482,
        2486,2489,2493,2493,2510,2510,2524,2525,2527,2529,2534,2545,2548,
        2553,2556,2556,2565,2570,2575,2576,2579,2600,2602,2608,2610,2611,
        2613,2614,2616,2617,2649,2652,2654,2654,2662,2671,2674,2676,2693,
        2701,2703,2705,2707,2728,2730,2736,2738,2739,2741,2745,2749,2749,
        2768,2768,2784,2785,2790,2799,2809,2809,2821,2828,2831,2832,2835,
        2856,2858,2864,2866,2867,2869,2873,2877,2877,2908,2909,2911,2913,
        2918,2927,2929,2935,2947,2947,2949,2954,2958,2960,2962,2965,2969,
        2970,2972,2972,2974,2975,2979,2980,2984,2986,2990,3001,3024,3024,
        3046,3058,3077,3084,3086,3088,3090,3112,3114,3129,3133,3133,3160,
        3162,3165,3165,3168,3169,3174,3183,3192,3198,3200,3200,3205,3212,
        3214,3216,3218,3240,3242,3251,3253,3257,3261,3261,3293,3294,3296,
        3297,3302,3311,3313,3314,3332,3340,3342,3344,3346,3386,3389,3389,
        3406,3406,3412,3414,3416,3425,3430,3448,3450,3455,3461,3478,3482,
        3505,3507,3515,3517,3517,3520,3526,3558,3567,3585,3632,3634,3635,
        3648,3654,3664,3673,3713,3714,3716,3716,3718,3722,3724,3747,3749,
        3749,3751,3760,3762,3763,3773,3773,3776,3780,3782,3782,3792,3801,
        3804,3807,3840,3840,3872,3891,3904,3911,3913,3948,3976,3980,4096,
        4138,4159,4169,4176,4181,4186,4189,4193,4193,4197,4198,4206,4208,
        4213,4225,4238,4238,4240,4249,4256,4293,4295,4295,4301,4301,4304,
        4346,4348,4680,4682,4685,4688,4694,4696,4696,4698,4701,4704,4744,
        4746,4749,4752,4784,4786,4789,4792,4798,4800,4800,4802,4805,4808,
        4822,4824,4880,4882,4885,4888,4954,4969,4988,4992,5007,5024,5109,
        5112,5117,5121,5740,5743,5759,5761,5786,5792,5866,5870,5880,5888,
        5905,5919,5937,5952,5969,5984,5996,5998,6000,6016,6067,6103,6103,
        6108,6108,6112,6121,6128,6137,6160,6169,6176,6264,6272,6276,6279,
        6312,6314,6314,6320,6389,6400,6430,6470,6509,6512,6516,6528,6571,
        6576,6601,6608,6618,6656,6678,6688,6740,6784,6793,6800,6809,6823,
        6823,6917,6963,6981,6988,6992,7001,7043,7072,7086,7141,7168,7203,
        7232,7241,7245,7293,7296,7306,7312,7354,7357,7359,7401,7404,7406,
        7411,7413,7414,7418,7418,7424,7615,7680,7957,7960,7965,7968,8005,
        8008,8013,8016,8023,8025,8025,8027,8027,8029,8029,8031,8061,8064,
        8116,8118,8124,8126,8126,8130,8132,8134,8140,8144,8147,8150,8155,
        8160,8172,8178,8180,8182,8188,8304,8305,8308,8313,8319,8329,8336,
        8348,8450,8450,8455,8455,8458,8467,8469,8469,8473,8477,8484,8484,
        8486,8486,8488,8488,8490,8493,8495,8505,8508,8511,8517,8521,8526,
        8526,8528,8585,9312,9371,9450,9471,10102,10131,11264,11492,11499,
        11502,11506,11507,11517,11517,11520,11557,11559,11559,11565,11565,
        11568,11623,11631,11631,11648,11670,11680,11686,11688,11694,11696,
        11702,11704,11710,11712,11718,11720,11726,11728,11734,11736,11742,
        11823,11823,12293,12295,12321,12329,12337,12341,12344,12348,12353,
        12438,12445,12447,12449,12538,12540,12543,12549,12591,12593,12686,
        12690,12693,12704,12735,12784,12799,12832,12841,12872,12879,12881,
        12895,12928,12937,12977,12991,13312,19903,19968,42124,42192,42237,
        42240,42508,42512,42539,42560,42606,42623,42653,42656,42735,42775,
        42783,42786,42888,42891,42957,42960,42961,42963,42963,42965,42972,
        42994,43009,43011,43013,43015,43018,43020,43042,43056,43061,43072,
        43123,43138,43187,43216,43225,43250,43255,43259,43259,43261,43262,
        43264,43301,43312,43334,43360,43388,43396,43442,43471,43481,43488,
        43492,43494,43518,43520,43560,43584,43586,43588,43595,43600,43609,
        43616,43638,43642,43642,43646,43695,43697,43697,43701,43702,43705,
        43709,43712,43712,43714,43714,43739,43741,43744,43754,43762,43764,
        43777,43782,43785,43790,43793,43798,43808,43814,43816,43822,43824,
        43866,43868,43881,43888,44002,44016,44025,44032,55203,55216,55238,
        55243,55291,63744,64109,64112,64217,64256,64262,64275,64279,64285,
        64285,64287,64296,64298,64310,64312,64316,64318,64318,64320,64321,
        64323,64324,64326,64433,64467,64829,64848,64911,64914,64967,65008,
        65019,65136,65140,65142,65276,65296,65305,65313,65338,65345,65370,
        65382,65470,65474,65479,65482,65487,65490,65495,65498,65500,65536,
        65547,65549,65574,65576,65594,65596,65597,65599,65613,65616,65629,
        65664,65786,65799,65843,65856,65912,65930,65931,66176,66204,66208,
        66256,66273,66299,66304,66339,66349,66378,66384,66421,66432,66461,
        66464,66499,66504,66511,66513,66517,66560,66717,66720,66729,66736,
        66771,66776,66811,66816,66855,66864,66915,66928,66938,66940,66954,
        66956,66962,66964,66965,66967,66977,66979,66993,66995,67001,67003,
        67004,67008,67059,67072,67382,67392,67413,67424,67431,67456,67461,
        67463,67504,67506,67514,67584,67589,67592,67592,67594,67637,67639,
        67640,67644,67644,67647,67669,67672,67702,67705,67742,67751,67759,
        67808,67826,67828,67829,67835,67867,67872,67897,67968,68023,68028,
        68047,68050,68096,68112,68115,68117,68119,68121,68149,68160,68168,
        68192,68222,68224,68255,68288,68295,68297,68324,68331,68335,68352,
        68405,68416,68437,68440,68466,68472,68497,68521,68527,68608,68680,
        68736,68786,68800,68850,68858,68899,68912,68921,68928,68965,68975,
        68997,69216,69246,69248,69289,69296,69297,69314,69316,69376,69415,
        69424,69445,69457,69460,69488,69505,69552,69579,69600,69622,69635,
        69687,69714,69743,69745,69746,69749,69749,69763,69807,69840,69864,
        69872,69881,69891,69926,69942,69951,69956,69956,69959,69959,69968,
        70002,70006,70006,70019,70066,70081,70084,70096,70106,70108,70108,
        70113,70132,70144,70161,70163,70187,70207,70208,70272,70278,70280,
        70280,70282,70285,70287,70301,70303,70312,70320,70366,70384,70393,
        70405,70412,70415,70416,70419,70440,70442,70448,70450,70451,70453,
        70457,70461,70461,70480,70480,70493,70497,70528,70537,70539,70539,
        70542,70542,70544,70581,70583,70583,70609,70609,70611,70611,70656,
        70708,70727,70730,70736,70745,70751,70753,70784,70831,70852,70853,
        70855,70855,70864,70873,71040,71086,71128,71131,71168,71215,71236,
        71236,71248,71257,71296,71338,71352,71352,71360,71369,71376,71395,
        71424,71450,71472,71483,71488,71494,71680,71723,71840,71922,71935,
        71942,71945,71945,71948,71955,71957,71958,71960,71983,71999,71999,
        72001,72001,72016,72025,72096,72103,72106,72144,72161,72161,72163,
        72163,72192,72192,72203,72242,72250,72250,72272,72272,72284,72329,
        72349,72349,72368,72440,72640,72672,72688,72697,72704,72712,72714,
        72750,72768,72768,72784,72812,72818,72847,72960,72966,72968,72969,
        72971,73008,73030,73030,73040,73049,73056,73061,73063,73064,73066,
        73097,73112,73112,73120,73129,73440,73458,73474,73474,73476,73488,
        73490,73523,73552,73561,73648,73648,73664,73684,73728,74649,74752,
        74862,74880,75075,77712,77808,77824,78895,78913,78918,78944,82938,
        82944,83526,90368,90397,90416,90425,92160,92728,92736,92766,92768,
        92777,92784,92862,92864,92873,92880,92909,92928,92975,92992,92995,
        93008,93017,93019,93025,93027,93047,93053,93071,93504,93548,93552,
        93561,93760,93846,93952,94026,94032,94032,94099,94111,94176,94177,
        94179,94179,94208,100343,100352,101589,101631,101640,110576,110579,
        110581,110587,110589,110590,110592,110882,110898,110898,110928,110930,
        110933,110933,110948,110951,110960,111355,113664,113770,113776,113788,
        113792,113800,113808,113817,118000,118009,119488,119507,119520,119539,
        119648,119672,119808,119892,119894,119964,119966,119967,119970,119970,
        119973,119974,119977,119980,119982,119993,119995,119995,119997,120003,
        120005,120069,120071,120074,120077,120084,120086,120092,120094,120121,
        120123,120126,120128,120132,120134,120134,120138,120144,120146,120485,
        120488,120512,120514,120538,120540,120570,120572,120596,120598,120628,
        120630,120654,120656,120686,120688,120712,120714,120744,120746,120770,
        120772,120779,120782,120831,122624,122654,122661,122666,122928,122989,
        123136,123180,123191,123197,123200,123209,123214,123214,123536,123565,
        123584,123627,123632,123641,124112,124139,124144,124153,124368,124397,
        124400,124410,124896,124902,124904,124907,124909,124910,124912,124926,
        124928,125124,125127,125135,125184,125251,125259,125259,125264,125273,
        126065,126123,126125,126127,126129,126132,126209,126253,126255,126269,
        126464,126467,126469,126495,126497,126498,126500,126500,126503,126503,
        126505,126514,126516,126519,126521,126521,126523,126523,126530,126530,
        126535,126535,126537,126537,126539,126539,126541,126543,126545,126546,
        126548,126548,126551,126551,126553,126553,126555,126555,126557,126557,
        126559,126559,126561,126562,126564,126564,126567,126570,126572,126578,
        126580,126583,126585,126588,126590,126590,126592,126601,126603,126619,
        126625,126627,126629,126633,126635,126651,127232,127244,130032,130041,
        131072,173791,173824,177977,177984,178205,178208,183969,183984,191456,
        191472,192093,194560,195101,196608,201546,201552,205743,2,0,91,91,
        123,123,2,0,9,10,32,32,2,0,93,93,125,125,7,0,10,10,34,34,39,39,91,
        91,93,93,123,123,125,125,2,0,34,34,39,39,2,0,80,80,112,112,2,0,65,
        65,97,97,2,0,84,84,116,116,2,0,69,69,101,101,2,0,82,82,114,114,2,
        0,78,78,110,110,2,0,85,85,117,117,2,0,76,76,108,108,2,0,73,73,105,
        105,2,0,83,83,115,115,2,0,79,79,111,111,2,0,72,72,104,104,772,0,
        45,45,48,57,65,90,95,95,97,122,170,170,178,179,181,181,185,186,188,
        190,192,214,216,246,248,705,710,721,736,740,748,748,750,750,880,
        884,886,887,890,893,895,895,902,902,904,906,908,908,910,929,931,
        1013,1015,1153,1162,1327,1329,1366,1369,1369,1376,1416,1488,1514,
        1519,1522,1568,1610,1632,1641,1646,1647,1649,1747,1749,1749,1765,
        1766,1774,1788,1791,1791,1808,1808,1810,1839,1869,1957,1969,1969,
        1984,2026,2036,2037,2042,2042,2048,2069,2074,2074,2084,2084,2088,
        2088,2112,2136,2144,2154,2160,2183,2185,2190,2208,2249,2308,2361,
        2365,2365,2384,2384,2392,2401,2406,2415,2417,2432,2437,2444,2447,
        2448,2451,2472,2474,2480,2482,2482,2486,2489,2493,2493,2510,2510,
        2524,2525,2527,2529,2534,2545,2548,2553,2556,2556,2565,2570,2575,
        2576,2579,2600,2602,2608,2610,2611,2613,2614,2616,2617,2649,2652,
        2654,2654,2662,2671,2674,2676,2693,2701,2703,2705,2707,2728,2730,
        2736,2738,2739,2741,2745,2749,2749,2768,2768,2784,2785,2790,2799,
        2809,2809,2821,2828,2831,2832,2835,2856,2858,2864,2866,2867,2869,
        2873,2877,2877,2908,2909,2911,2913,2918,2927,2929,2935,2947,2947,
        2949,2954,2958,2960,2962,2965,2969,2970,2972,2972,2974,2975,2979,
        2980,2984,2986,2990,3001,3024,3024,3046,3058,3077,3084,3086,3088,
        3090,3112,3114,3129,3133,3133,3160,3162,3165,3165,3168,3169,3174,
        3183,3192,3198,3200,3200,3205,3212,3214,3216,3218,3240,3242,3251,
        3253,3257,3261,3261,3293,3294,3296,3297,3302,3311,3313,3314,3332,
        3340,3342,3344,3346,3386,3389,3389,3406,3406,3412,3414,3416,3425,
        3430,3448,3450,3455,3461,3478,3482,3505,3507,3515,3517,3517,3520,
        3526,3558,3567,3585,3632,3634,3635,3648,3654,3664,3673,3713,3714,
        3716,3716,3718,3722,3724,3747,3749,3749,3751,3760,3762,3763,3773,
        3773,3776,3780,3782,3782,3792,3801,3804,3807,3840,3840,3872,3891,
        3904,3911,3913,3948,3976,3980,4096,4138,4159,4169,4176,4181,4186,
        4189,4193,4193,4197,4198,4206,4208,4213,4225,4238,4238,4240,4249,
        4256,4293,4295,4295,4301,4301,4304,4346,4348,4680,4682,4685,4688,
        4694,4696,4696,4698,4701,4704,4744,4746,4749,4752,4784,4786,4789,
        4792,4798,4800,4800,4802,4805,4808,4822,4824,4880,4882,4885,4888,
        4954,4969,4988,4992,5007,5024,5109,5112,5117,5121,5740,5743,5759,
        5761,5786,5792,5866,5870,5880,5888,5905,5919,5937,5952,5969,5984,
        5996,5998,6000,6016,6067,6103,6103,6108,6108,6112,6121,6128,6137,
        6160,6169,6176,6264,6272,6276,6279,6312,6314,6314,6320,6389,6400,
        6430,6470,6509,6512,6516,6528,6571,6576,6601,6608,6618,6656,6678,
        6688,6740,6784,6793,6800,6809,6823,6823,6917,6963,6981,6988,6992,
        7001,7043,7072,7086,7141,7168,7203,7232,7241,7245,7293,7296,7306,
        7312,7354,7357,7359,7401,7404,7406,7411,7413,7414,7418,7418,7424,
        7615,7680,7957,7960,7965,7968,8005,8008,8013,8016,8023,8025,8025,
        8027,8027,8029,8029,8031,8061,8064,8116,8118,8124,8126,8126,8130,
        8132,8134,8140,8144,8147,8150,8155,8160,8172,8178,8180,8182,8188,
        8304,8305,8308,8313,8319,8329,8336,8348,8450,8450,8455,8455,8458,
        8467,8469,8469,8473,8477,8484,8484,8486,8486,8488,8488,8490,8493,
        8495,8505,8508,8511,8517,8521,8526,8526,8528,8585,9312,9371,9450,
        9471,10102,10131,11264,11492,11499,11502,11506,11507,11517,11517,
        11520,11557,11559,11559,11565,11565,11568,11623,11631,11631,11648,
        11670,11680,11686,11688,11694,11696,11702,11704,11710,11712,11718,
        11720,11726,11728,11734,11736,11742,11823,11823,12293,12295,12321,
        12329,12337,12341,12344,12348,12353,12438,12445,12447,12449,12538,
        12540,12543,12549,12591,12593,12686,12690,12693,12704,12735,12784,
        12799,12832,12841,12872,12879,12881,12895,12928,12937,12977,12991,
        13312,19903,19968,42124,42192,42237,42240,42508,42512,42539,42560,
        42606,42623,42653,42656,42735,42775,42783,42786,42888,42891,42957,
        42960,42961,42963,42963,42965,42972,42994,43009,43011,43013,43015,
        43018,43020,43042,43056,43061,43072,43123,43138,43187,43216,43225,
        43250,43255,43259,43259,43261,43262,43264,43301,43312,43334,43360,
        43388,43396,43442,43471,43481,43488,43492,43494,43518,43520,43560,
        43584,43586,43588,43595,43600,43609,43616,43638,43642,43642,43646,
        43695,43697,43697,43701,43702,43705,43709,43712,43712,43714,43714,
        43739,43741,43744,43754,43762,43764,43777,43782,43785,43790,43793,
        43798,43808,43814,43816,43822,43824,43866,43868,43881,43888,44002,
        44016,44025,44032,55203,55216,55238,55243,55291,63744,64109,64112,
        64217,64256,64262,64275,64279,64285,64285,64287,64296,64298,64310,
        64312,64316,64318,64318,64320,64321,64323,64324,64326,64433,64467,
        64829,64848,64911,64914,64967,65008,65019,65136,65140,65142,65276,
        65296,65305,65313,65338,65345,65370,65382,65470,65474,65479,65482,
        65487,65490,65495,65498,65500,65536,65547,65549,65574,65576,65594,
        65596,65597,65599,65613,65616,65629,65664,65786,65799,65843,65856,
        65912,65930,65931,66176,66204,66208,66256,66273,66299,66304,66339,
        66349,66378,66384,66421,66432,66461,66464,66499,66504,66511,66513,
        66517,66560,66717,66720,66729,66736,66771,66776,66811,66816,66855,
        66864,66915,66928,66938,66940,66954,66956,66962,66964,66965,66967,
        66977,66979,66993,66995,67001,67003,67004,67008,67059,67072,67382,
        67392,67413,67424,67431,67456,67461,67463,67504,67506,67514,67584,
        67589,67592,67592,67594,67637,67639,67640,67644,67644,67647,67669,
        67672,67702,67705,67742,67751,67759,67808,67826,67828,67829,67835,
        67867,67872,67897,67968,68023,68028,68047,68050,68096,68112,68115,
        68117,68119,68121,68149,68160,68168,68192,68222,68224,68255,68288,
        68295,68297,68324,68331,68335,68352,68405,68416,68437,68440,68466,
        68472,68497,68521,68527,68608,68680,68736,68786,68800,68850,68858,
        68899,68912,68921,68928,68965,68975,68997,69216,69246,69248,69289,
        69296,69297,69314,69316,69376,69415,69424,69445,69457,69460,69488,
        69505,69552,69579,69600,69622,69635,69687,69714,69743,69745,69746,
        69749,69749,69763,69807,69840,69864,69872,69881,69891,69926,69942,
        69951,69956,69956,69959,69959,69968,70002,70006,70006,70019,70066,
        70081,70084,70096,70106,70108,70108,70113,70132,70144,70161,70163,
        70187,70207,70208,70272,70278,70280,70280,70282,70285,70287,70301,
        70303,70312,70320,70366,70384,70393,70405,70412,70415,70416,70419,
        70440,70442,70448,70450,70451,70453,70457,70461,70461,70480,70480,
        70493,70497,70528,70537,70539,70539,70542,70542,70544,70581,70583,
        70583,70609,70609,70611,70611,70656,70708,70727,70730,70736,70745,
        70751,70753,70784,70831,70852,70853,70855,70855,70864,70873,71040,
        71086,71128,71131,71168,71215,71236,71236,71248,71257,71296,71338,
        71352,71352,71360,71369,71376,71395,71424,71450,71472,71483,71488,
        71494,71680,71723,71840,71922,71935,71942,71945,71945,71948,71955,
        71957,71958,71960,71983,71999,71999,72001,72001,72016,72025,72096,
        72103,72106,72144,72161,72161,72163,72163,72192,72192,72203,72242,
        72250,72250,72272,72272,72284,72329,72349,72349,72368,72440,72640,
        72672,72688,72697,72704,72712,72714,72750,72768,72768,72784,72812,
        72818,72847,72960,72966,72968,72969,72971,73008,73030,73030,73040,
        73049,73056,73061,73063,73064,73066,73097,73112,73112,73120,73129,
        73440,73458,73474,73474,73476,73488,73490,73523,73552,73561,73648,
        73648,73664,73684,73728,74649,74752,74862,74880,75075,77712,77808,
        77824,78895,78913,78918,78944,82938,82944,83526,90368,90397,90416,
        90425,92160,92728,92736,92766,92768,92777,92784,92862,92864,92873,
        92880,92909,92928,92975,92992,92995,93008,93017,93019,93025,93027,
        93047,93053,93071,93504,93548,93552,93561,93760,93846,93952,94026,
        94032,94032,94099,94111,94176,94177,94179,94179,94208,100343,100352,
        101589,101631,101640,110576,110579,110581,110587,110589,110590,110592,
        110882,110898,110898,110928,110930,110933,110933,110948,110951,110960,
        111355,113664,113770,113776,113788,113792,113800,113808,113817,118000,
        118009,119488,119507,119520,119539,119648,119672,119808,119892,119894,
        119964,119966,119967,119970,119970,119973,119974,119977,119980,119982,
        119993,119995,119995,119997,120003,120005,120069,120071,120074,120077,
        120084,120086,120092,120094,120121,120123,120126,120128,120132,120134,
        120134,120138,120144,120146,120485,120488,120512,120514,120538,120540,
        120570,120572,120596,120598,120628,120630,120654,120656,120686,120688,
        120712,120714,120744,120746,120770,120772,120779,120782,120831,122624,
        122654,122661,122666,122928,122989,123136,123180,123191,123197,123200,
        123209,123214,123214,123536,123565,123584,123627,123632,123641,124112,
        124139,124144,124153,124368,124397,124400,124410,124896,124902,124904,
        124907,124909,124910,124912,124926,124928,125124,125127,125135,125184,
        125251,125259,125259,125264,125273,126065,126123,126125,126127,126129,
        126132,126209,126253,126255,126269,126464,126467,126469,126495,126497,
        126498,126500,126500,126503,126503,126505,126514,126516,126519,126521,
        126521,126523,126523,126530,126530,126535,126535,126537,126537,126539,
        126539,126541,126543,126545,126546,126548,126548,126551,126551,126553,
        126553,126555,126555,126557,126557,126559,126559,126561,126562,126564,
        126564,126567,126570,126572,126578,126580,126583,126585,126588,126590,
        126590,126592,126601,126603,126619,126625,126627,126629,126633,126635,
        126651,127232,127244,130032,130041,131072,173791,173824,177977,177984,
        178205,178208,183969,183984,191456,191472,192093,194560,195101,196608,
        201546,201552,205743,3,0,48,57,65,90,97,122,4,0,48,57,65,90,95,95,
        97,122,3,0,9,9,11,12,32,32,2,0,67,67,99,99,2,0,70,70,102,102,2,0,
        77,77,109,109,2,0,86,86,118,118,2,0,71,71,103,103,2,0,68,68,100,
        100,2,0,81,81,113,113,2,0,89,89,121,121,2,0,75,75,107,107,2,0,66,
        66,98,98,2,0,88,88,120,120,2,0,87,87,119,119,2,0,10,10,93,93,4,0,
        43,46,48,57,65,90,97,122,5,0,10,10,34,34,92,92,123,123,125,125,4,
        0,10,10,45,45,60,60,96,96,2,0,45,45,60,60,3,0,9,9,32,32,44,44,3,
        0,9,10,32,32,44,44,3,0,32,32,88,88,120,120,7,0,9,10,32,33,40,41,
        60,60,62,62,91,93,96,96,2151,0,53,1,0,0,0,0,55,1,0,0,0,0,57,1,0,
        0,0,0,59,1,0,0,0,0,61,1,0,0,0,0,63,1,0,0,0,0,65,1,0,0,0,0,67,1,0,
        0,0,0,69,1,0,0,0,0,71,1,0,0,0,1,73,1,0,0,0,1,75,1,0,0,0,1,77,1,0,
        0,0,1,79,1,0,0,0,1,81,1,0,0,0,1,83,1,0,0,0,2,85,1,0,0,0,2,87,1,0,
        0,0,3,89,1,0,0,0,3,91,1,0,0,0,3,93,1,0,0,0,3,95,1,0,0,0,3,97,1,0,
        0,0,4,99,1,0,0,0,4,101,1,0,0,0,4,103,1,0,0,0,4,105,1,0,0,0,5,107,
        1,0,0,0,5,109,1,0,0,0,5,111,1,0,0,0,5,113,1,0,0,0,5,115,1,0,0,0,
        5,117,1,0,0,0,6,119,1,0,0,0,6,121,1,0,0,0,6,123,1,0,0,0,6,125,1,
        0,0,0,6,127,1,0,0,0,6,129,1,0,0,0,6,131,1,0,0,0,6,133,1,0,0,0,6,
        135,1,0,0,0,7,137,1,0,0,0,7,139,1,0,0,0,8,141,1,0,0,0,8,143,1,0,
        0,0,8,145,1,0,0,0,9,147,1,0,0,0,9,149,1,0,0,0,9,151,1,0,0,0,10,153,
        1,0,0,0,10,155,1,0,0,0,10,157,1,0,0,0,10,159,1,0,0,0,10,161,1,0,
        0,0,10,163,1,0,0,0,10,165,1,0,0,0,10,167,1,0,0,0,10,169,1,0,0,0,
        10,171,1,0,0,0,10,173,1,0,0,0,10,175,1,0,0,0,10,177,1,0,0,0,10,179,
        1,0,0,0,10,181,1,0,0,0,10,183,1,0,0,0,10,185,1,0,0,0,10,187,1,0,
        0,0,10,189,1,0,0,0,10,191,1,0,0,0,11,193,1,0,0,0,11,195,1,0,0,0,
        11,197,1,0,0,0,11,199,1,0,0,0,12,201,1,0,0,0,12,203,1,0,0,0,12,205,
        1,0,0,0,12,207,1,0,0,0,12,209,1,0,0,0,12,211,1,0,0,0,12,213,1,0,
        0,0,12,215,1,0,0,0,12,217,1,0,0,0,12,219,1,0,0,0,12,221,1,0,0,0,
        12,223,1,0,0,0,12,225,1,0,0,0,12,227,1,0,0,0,12,229,1,0,0,0,12,231,
        1,0,0,0,12,233,1,0,0,0,12,235,1,0,0,0,12,237,1,0,0,0,12,239,1,0,
        0,0,12,241,1,0,0,0,12,243,1,0,0,0,12,245,1,0,0,0,12,247,1,0,0,0,
        12,249,1,0,0,0,12,251,1,0,0,0,12,253,1,0,0,0,12,255,1,0,0,0,12,257,
        1,0,0,0,12,259,1,0,0,0,12,261,1,0,0,0,12,263,1,0,0,0,12,265,1,0,
        0,0,12,267,1,0,0,0,12,269,1,0,0,0,12,271,1,0,0,0,12,273,1,0,0,0,
        12,275,1,0,0,0,12,277,1,0,0,0,12,279,1,0,0,0,12,281,1,0,0,0,12,283,
        1,0,0,0,12,285,1,0,0,0,12,287,1,0,0,0,12,289,1,0,0,0,12,291,1,0,
        0,0,12,293,1,0,0,0,12,295,1,0,0,0,12,297,1,0,0,0,12,299,1,0,0,0,
        12,301,1,0,0,0,12,303,1,0,0,0,12,305,1,0,0,0,12,307,1,0,0,0,12,309,
        1,0,0,0,12,311,1,0,0,0,12,313,1,0,0,0,12,315,1,0,0,0,12,317,1,0,
        0,0,13,319,1,0,0,0,13,321,1,0,0,0,14,323,1,0,0,0,14,325,1,0,0,0,
        14,327,1,0,0,0,15,329,1,0,0,0,15,331,1,0,0,0,15,333,1,0,0,0,15,335,
        1,0,0,0,15,337,1,0,0,0,15,339,1,0,0,0,15,341,1,0,0,0,15,343,1,0,
        0,0,15,345,1,0,0,0,16,347,1,0,0,0,16,349,1,0,0,0,16,351,1,0,0,0,
        16,353,1,0,0,0,16,355,1,0,0,0,16,357,1,0,0,0,17,359,1,0,0,0,17,361,
        1,0,0,0,17,363,1,0,0,0,17,365,1,0,0,0,17,367,1,0,0,0,17,369,1,0,
        0,0,17,371,1,0,0,0,17,373,1,0,0,0,17,375,1,0,0,0,17,377,1,0,0,0,
        17,379,1,0,0,0,18,381,1,0,0,0,18,383,1,0,0,0,18,385,1,0,0,0,18,387,
        1,0,0,0,18,389,1,0,0,0,18,391,1,0,0,0,18,393,1,0,0,0,18,395,1,0,
        0,0,19,397,1,0,0,0,19,399,1,0,0,0,19,401,1,0,0,0,19,403,1,0,0,0,
        20,405,1,0,0,0,20,407,1,0,0,0,20,409,1,0,0,0,21,411,1,0,0,0,21,413,
        1,0,0,0,22,415,1,0,0,0,22,417,1,0,0,0,22,419,1,0,0,0,22,421,1,0,
        0,0,22,423,1,0,0,0,22,425,1,0,0,0,22,427,1,0,0,0,22,429,1,0,0,0,
        22,431,1,0,0,0,22,433,1,0,0,0,22,435,1,0,0,0,22,437,1,0,0,0,22,439,
        1,0,0,0,22,441,1,0,0,0,22,443,1,0,0,0,22,445,1,0,0,0,22,447,1,0,
        0,0,23,456,1,0,0,0,25,458,1,0,0,0,27,479,1,0,0,0,29,496,1,0,0,0,
        31,516,1,0,0,0,33,538,1,0,0,0,35,560,1,0,0,0,37,592,1,0,0,0,39,594,
        1,0,0,0,41,665,1,0,0,0,43,694,1,0,0,0,45,699,1,0,0,0,47,710,1,0,
        0,0,49,732,1,0,0,0,51,734,1,0,0,0,53,736,1,0,0,0,55,750,1,0,0,0,
        57,756,1,0,0,0,59,762,1,0,0,0,61,768,1,0,0,0,63,773,1,0,0,0,65,778,
        1,0,0,0,67,783,1,0,0,0,69,788,1,0,0,0,71,793,1,0,0,0,73,798,1,0,
        0,0,75,812,1,0,0,0,77,817,1,0,0,0,79,824,1,0,0,0,81,839,1,0,0,0,
        83,855,1,0,0,0,85,860,1,0,0,0,87,864,1,0,0,0,89,871,1,0,0,0,91,876,
        1,0,0,0,93,882,1,0,0,0,95,888,1,0,0,0,97,893,1,0,0,0,99,899,1,0,
        0,0,101,910,1,0,0,0,103,917,1,0,0,0,105,923,1,0,0,0,107,930,1,0,
        0,0,109,934,1,0,0,0,111,939,1,0,0,0,113,945,1,0,0,0,115,951,1,0,
        0,0,117,955,1,0,0,0,119,960,1,0,0,0,121,965,1,0,0,0,123,971,1,0,
        0,0,125,977,1,0,0,0,127,981,1,0,0,0,129,985,1,0,0,0,131,989,1,0,
        0,0,133,993,1,0,0,0,135,997,1,0,0,0,137,1003,1,0,0,0,139,1009,1,
        0,0,0,141,1014,1,0,0,0,143,1037,1,0,0,0,145,1042,1,0,0,0,147,1048,
        1,0,0,0,149,1071,1,0,0,0,151,1076,1,0,0,0,153,1082,1,0,0,0,155,1087,
        1,0,0,0,157,1101,1,0,0,0,159,1105,1,0,0,0,161,1109,1,0,0,0,163,1113,
        1,0,0,0,165,1117,1,0,0,0,167,1135,1,0,0,0,169,1155,1,0,0,0,171,1160,
        1,0,0,0,173,1164,1,0,0,0,175,1168,1,0,0,0,177,1173,1,0,0,0,179,1178,
        1,0,0,0,181,1187,1,0,0,0,183,1194,1,0,0,0,185,1203,1,0,0,0,187,1214,
        1,0,0,0,189,1219,1,0,0,0,191,1225,1,0,0,0,193,1232,1,0,0,0,195,1238,
        1,0,0,0,197,1242,1,0,0,0,199,1247,1,0,0,0,201,1253,1,0,0,0,203,1257,
        1,0,0,0,205,1261,1,0,0,0,207,1265,1,0,0,0,209,1269,1,0,0,0,211,1273,
        1,0,0,0,213,1284,1,0,0,0,215,1295,1,0,0,0,217,1305,1,0,0,0,219,1316,
        1,0,0,0,221,1325,1,0,0,0,223,1330,1,0,0,0,225,1339,1,0,0,0,227,1346,
        1,0,0,0,229,1352,1,0,0,0,231,1358,1,0,0,0,233,1364,1,0,0,0,235,1370,
        1,0,0,0,237,1373,1,0,0,0,239,1381,1,0,0,0,241,1389,1,0,0,0,243,1402,
        1,0,0,0,245,1424,1,0,0,0,247,1436,1,0,0,0,249,1440,1,0,0,0,251,1449,
        1,0,0,0,253,1458,1,0,0,0,255,1472,1,0,0,0,257,1481,1,0,0,0,259,1492,
        1,0,0,0,261,1503,1,0,0,0,263,1512,1,0,0,0,265,1519,1,0,0,0,267,1524,
        1,0,0,0,269,1528,1,0,0,0,271,1532,1,0,0,0,273,1542,1,0,0,0,275,1549,
        1,0,0,0,277,1559,1,0,0,0,279,1565,1,0,0,0,281,1570,1,0,0,0,283,1580,
        1,0,0,0,285,1590,1,0,0,0,287,1602,1,0,0,0,289,1611,1,0,0,0,291,1620,
        1,0,0,0,293,1631,1,0,0,0,295,1642,1,0,0,0,297,1648,1,0,0,0,299,1655,
        1,0,0,0,301,1661,1,0,0,0,303,1666,1,0,0,0,305,1681,1,0,0,0,307,1693,
        1,0,0,0,309,1703,1,0,0,0,311,1708,1,0,0,0,313,1715,1,0,0,0,315,1722,
        1,0,0,0,317,1728,1,0,0,0,319,1733,1,0,0,0,321,1737,1,0,0,0,323,1743,
        1,0,0,0,325,1747,1,0,0,0,327,1752,1,0,0,0,329,1756,1,0,0,0,331,1759,
        1,0,0,0,333,1762,1,0,0,0,335,1773,1,0,0,0,337,1775,1,0,0,0,339,1777,
        1,0,0,0,341,1781,1,0,0,0,343,1785,1,0,0,0,345,1789,1,0,0,0,347,1791,
        1,0,0,0,349,1796,1,0,0,0,351,1801,1,0,0,0,353,1805,1,0,0,0,355,1810,
        1,0,0,0,357,1814,1,0,0,0,359,1816,1,0,0,0,361,1833,1,0,0,0,363,1841,
        1,0,0,0,365,1854,1,0,0,0,367,1872,1,0,0,0,369,1885,1,0,0,0,371,1891,
        1,0,0,0,373,1895,1,0,0,0,375,1907,1,0,0,0,377,1910,1,0,0,0,379,1917,
        1,0,0,0,381,1921,1,0,0,0,383,1923,1,0,0,0,385,1925,1,0,0,0,387,1935,
        1,0,0,0,389,1950,1,0,0,0,391,1956,1,0,0,0,393,1961,1,0,0,0,395,1967,
        1,0,0,0,397,1972,1,0,0,0,399,1976,1,0,0,0,401,1981,1,0,0,0,403,1986,
        1,0,0,0,405,1992,1,0,0,0,407,1998,1,0,0,0,409,2003,1,0,0,0,411,2009,
        1,0,0,0,413,2013,1,0,0,0,415,2018,1,0,0,0,417,2026,1,0,0,0,419,2033,
        1,0,0,0,421,2036,1,0,0,0,423,2039,1,0,0,0,425,2043,1,0,0,0,427,2046,
        1,0,0,0,429,2049,1,0,0,0,431,2051,1,0,0,0,433,2053,1,0,0,0,435,2055,
        1,0,0,0,437,2057,1,0,0,0,439,2059,1,0,0,0,441,2061,1,0,0,0,443,2064,
        1,0,0,0,445,2069,1,0,0,0,447,2073,1,0,0,0,449,454,7,0,0,0,450,452,
        7,0,0,0,451,453,7,0,0,0,452,451,1,0,0,0,452,453,1,0,0,0,453,455,
        1,0,0,0,454,450,1,0,0,0,454,455,1,0,0,0,455,457,1,0,0,0,456,449,
        1,0,0,0,456,457,1,0,0,0,457,24,1,0,0,0,458,460,5,35,0,0,459,461,
        5,35,0,0,460,459,1,0,0,0,460,461,1,0,0,0,461,463,1,0,0,0,462,464,
        5,35,0,0,463,462,1,0,0,0,463,464,1,0,0,0,464,466,1,0,0,0,465,467,
        5,35,0,0,466,465,1,0,0,0,466,467,1,0,0,0,467,469,1,0,0,0,468,470,
        5,35,0,0,469,468,1,0,0,0,469,470,1,0,0,0,470,472,1,0,0,0,471,473,
        5,35,0,0,472,471,1,0,0,0,472,473,1,0,0,0,473,475,1,0,0,0,474,476,
        7,0,0,0,475,474,1,0,0,0,476,477,1,0,0,0,477,475,1,0,0,0,477,478,
        1,0,0,0,478,26,1,0,0,0,479,480,3,23,0,0,480,481,5,96,0,0,481,482,
        5,96,0,0,482,483,5,96,0,0,483,487,1,0,0,0,484,486,5,96,0,0,485,484,
        1,0,0,0,486,489,1,0,0,0,487,485,1,0,0,0,487,488,1,0,0,0,488,493,
        1,0,0,0,489,487,1,0,0,0,490,492,8,1,0,0,491,490,1,0,0,0,492,495,
        1,0,0,0,493,491,1,0,0,0,493,494,1,0,0,0,494,28,1,0,0,0,495,493,1,
        0,0,0,496,497,3,23,0,0,497,498,5,126,0,0,498,499,5,126,0,0,499,500,
        5,126,0,0,500,504,1,0,0,0,501,503,5,126,0,0,502,501,1,0,0,0,503,
        506,1,0,0,0,504,502,1,0,0,0,504,505,1,0,0,0,505,510,1,0,0,0,506,
        504,1,0,0,0,507,509,8,1,0,0,508,507,1,0,0,0,509,512,1,0,0,0,510,
        508,1,0,0,0,510,511,1,0,0,0,511,30,1,0,0,0,512,510,1,0,0,0,513,515,
        7,0,0,0,514,513,1,0,0,0,515,518,1,0,0,0,516,514,1,0,0,0,516,517,
        1,0,0,0,517,519,1,0,0,0,518,516,1,0,0,0,519,523,5,124,0,0,520,522,
        8,1,0,0,521,520,1,0,0,0,522,525,1,0,0,0,523,521,1,0,0,0,523,524,
        1,0,0,0,524,526,1,0,0,0,525,523,1,0,0,0,526,530,5,124,0,0,527,529,
        7,0,0,0,528,527,1,0,0,0,529,532,1,0,0,0,530,528,1,0,0,0,530,531,
        1,0,0,0,531,533,1,0,0,0,532,530,1,0,0,0,533,534,5,10,0,0,534,32,
        1,0,0,0,535,537,7,0,0,0,536,535,1,0,0,0,537,540,1,0,0,0,538,536,
        1,0,0,0,538,539,1,0,0,0,539,545,1,0,0,0,540,538,1,0,0,0,541,546,
        7,2,0,0,542,543,3,35,6,0,543,544,5,46,0,0,544,546,1,0,0,0,545,541,
        1,0,0,0,545,542,1,0,0,0,546,548,1,0,0,0,547,549,7,0,0,0,548,547,
        1,0,0,0,549,550,1,0,0,0,550,548,1,0,0,0,550,551,1,0,0,0,551,555,
        1,0,0,0,552,554,8,1,0,0,553,552,1,0,0,0,554,557,1,0,0,0,555,553,
        1,0,0,0,555,556,1,0,0,0,556,558,1,0,0,0,557,555,1,0,0,0,558,559,
        5,10,0,0,559,34,1,0,0,0,560,562,7,3,0,0,561,563,7,3,0,0,562,561,
        1,0,0,0,562,563,1,0,0,0,563,565,1,0,0,0,564,566,7,3,0,0,565,564,
        1,0,0,0,565,566,1,0,0,0,566,568,1,0,0,0,567,569,7,3,0,0,568,567,
        1,0,0,0,568,569,1,0,0,0,569,571,1,0,0,0,570,572,7,3,0,0,571,570,
        1,0,0,0,571,572,1,0,0,0,572,574,1,0,0,0,573,575,7,3,0,0,574,573,
        1,0,0,0,574,575,1,0,0,0,575,577,1,0,0,0,576,578,7,3,0,0,577,576,
        1,0,0,0,577,578,1,0,0,0,578,580,1,0,0,0,579,581,7,3,0,0,580,579,
        1,0,0,0,580,581,1,0,0,0,581,583,1,0,0,0,582,584,7,3,0,0,583,582,
        1,0,0,0,583,584,1,0,0,0,584,36,1,0,0,0,585,590,5,32,0,0,586,588,
        5,32,0,0,587,589,5,32,0,0,588,587,1,0,0,0,588,589,1,0,0,0,589,591,
        1,0,0,0,590,586,1,0,0,0,590,591,1,0,0,0,591,593,1,0,0,0,592,585,
        1,0,0,0,592,593,1,0,0,0,593,38,1,0,0,0,594,652,3,37,7,0,595,599,
        5,45,0,0,596,598,7,0,0,0,597,596,1,0,0,0,598,601,1,0,0,0,599,597,
        1,0,0,0,599,600,1,0,0,0,600,602,1,0,0,0,601,599,1,0,0,0,602,610,
        5,45,0,0,603,605,7,0,0,0,604,603,1,0,0,0,605,608,1,0,0,0,606,604,
        1,0,0,0,606,607,1,0,0,0,607,609,1,0,0,0,608,606,1,0,0,0,609,611,
        5,45,0,0,610,606,1,0,0,0,611,612,1,0,0,0,612,610,1,0,0,0,612,613,
        1,0,0,0,613,653,1,0,0,0,614,618,5,42,0,0,615,617,7,0,0,0,616,615,
        1,0,0,0,617,620,1,0,0,0,618,616,1,0,0,0,618,619,1,0,0,0,619,621,
        1,0,0,0,620,618,1,0,0,0,621,629,5,42,0,0,622,624,7,0,0,0,623,622,
        1,0,0,0,624,627,1,0,0,0,625,623,1,0,0,0,625,626,1,0,0,0,626,628,
        1,0,0,0,627,625,1,0,0,0,628,630,5,42,0,0,629,625,1,0,0,0,630,631,
        1,0,0,0,631,629,1,0,0,0,631,632,1,0,0,0,632,653,1,0,0,0,633,637,
        5,95,0,0,634,636,7,0,0,0,635,634,1,0,0,0,636,639,1,0,0,0,637,635,
        1,0,0,0,637,638,1,0,0,0,638,640,1,0,0,0,639,637,1,0,0,0,640,648,
        5,95,0,0,641,643,7,0,0,0,642,641,1,0,0,0,643,646,1,0,0,0,644,642,
        1,0,0,0,644,645,1,0,0,0,645,647,1,0,0,0,646,644,1,0,0,0,647,649,
        5,95,0,0,648,644,1,0,0,0,649,650,1,0,0,0,650,648,1,0,0,0,650,651,
        1,0,0,0,651,653,1,0,0,0,652,595,1,0,0,0,652,614,1,0,0,0,652,633,
        1,0,0,0,653,657,1,0,0,0,654,656,7,0,0,0,655,654,1,0,0,0,656,659,
        1,0,0,0,657,655,1,0,0,0,657,658,1,0,0,0,658,660,1,0,0,0,659,657,
        1,0,0,0,660,661,5,10,0,0,661,40,1,0,0,0,662,664,7,0,0,0,663,662,
        1,0,0,0,664,667,1,0,0,0,665,663,1,0,0,0,665,666,1,0,0,0,666,668,
        1,0,0,0,667,665,1,0,0,0,668,669,5,60,0,0,669,670,5,33,0,0,670,671,
        5,45,0,0,671,672,5,45,0,0,672,676,1,0,0,0,673,675,8,1,0,0,674,673,
        1,0,0,0,675,678,1,0,0,0,676,674,1,0,0,0,676,677,1,0,0,0,677,679,
        1,0,0,0,678,676,1,0,0,0,679,680,5,45,0,0,680,681,5,45,0,0,681,682,
        5,62,0,0,682,686,1,0,0,0,683,685,7,0,0,0,684,683,1,0,0,0,685,688,
        1,0,0,0,686,684,1,0,0,0,686,687,1,0,0,0,687,689,1,0,0,0,688,686,
        1,0,0,0,689,690,5,10,0,0,690,42,1,0,0,0,691,693,7,0,0,0,692,691,
        1,0,0,0,693,696,1,0,0,0,694,692,1,0,0,0,694,695,1,0,0,0,695,697,
        1,0,0,0,696,694,1,0,0,0,697,698,5,10,0,0,698,44,1,0,0,0,699,705,
        5,34,0,0,700,704,8,4,0,0,701,702,5,92,0,0,702,704,8,1,0,0,703,700,
        1,0,0,0,703,701,1,0,0,0,704,707,1,0,0,0,705,703,1,0,0,0,705,706,
        1,0,0,0,706,708,1,0,0,0,707,705,1,0,0,0,708,709,5,34,0,0,709,46,
        1,0,0,0,710,716,5,39,0,0,711,715,8,5,0,0,712,713,5,39,0,0,713,715,
        5,39,0,0,714,711,1,0,0,0,714,712,1,0,0,0,715,718,1,0,0,0,716,714,
        1,0,0,0,716,717,1,0,0,0,717,719,1,0,0,0,718,716,1,0,0,0,719,720,
        5,39,0,0,720,48,1,0,0,0,721,733,3,45,11,0,722,733,3,47,12,0,723,
        729,8,6,0,0,724,728,8,7,0,0,725,726,5,58,0,0,726,728,8,8,0,0,727,
        724,1,0,0,0,727,725,1,0,0,0,728,731,1,0,0,0,729,727,1,0,0,0,729,
        730,1,0,0,0,730,733,1,0,0,0,731,729,1,0,0,0,732,721,1,0,0,0,732,
        722,1,0,0,0,732,723,1,0,0,0,733,50,1,0,0,0,734,735,7,9,0,0,735,52,
        1,0,0,0,736,737,5,45,0,0,737,738,5,45,0,0,738,739,5,45,0,0,739,743,
        1,0,0,0,740,742,7,0,0,0,741,740,1,0,0,0,742,745,1,0,0,0,743,741,
        1,0,0,0,743,744,1,0,0,0,744,746,1,0,0,0,745,743,1,0,0,0,746,747,
        5,10,0,0,747,748,1,0,0,0,748,749,6,15,0,0,749,54,1,0,0,0,750,751,
        3,25,1,0,751,752,1,0,0,0,752,753,6,16,1,0,753,754,6,16,2,0,754,755,
        6,16,3,0,755,56,1,0,0,0,756,757,3,27,2,0,757,758,6,17,4,0,758,759,
        1,0,0,0,759,760,6,17,5,0,760,761,6,17,6,0,761,58,1,0,0,0,762,763,
        3,29,3,0,763,764,6,18,7,0,764,765,1,0,0,0,765,766,6,18,5,0,766,767,
        6,18,8,0,767,60,1,0,0,0,768,769,3,31,4,0,769,770,1,0,0,0,770,771,
        6,19,9,0,771,772,6,19,2,0,772,62,1,0,0,0,773,774,3,39,8,0,774,775,
        1,0,0,0,775,776,6,20,10,0,776,777,6,20,2,0,777,64,1,0,0,0,778,779,
        3,33,5,0,779,780,1,0,0,0,780,781,6,21,11,0,781,782,6,21,2,0,782,
        66,1,0,0,0,783,784,3,41,9,0,784,785,1,0,0,0,785,786,6,22,12,0,786,
        787,6,22,2,0,787,68,1,0,0,0,788,789,3,43,10,0,789,790,1,0,0,0,790,
        791,6,23,13,0,791,792,6,23,2,0,792,70,1,0,0,0,793,794,8,1,0,0,794,
        795,1,0,0,0,795,796,6,24,14,0,796,797,6,24,15,0,797,72,1,0,0,0,798,
        799,5,45,0,0,799,800,5,45,0,0,800,801,5,45,0,0,801,805,1,0,0,0,802,
        804,7,0,0,0,803,802,1,0,0,0,804,807,1,0,0,0,805,803,1,0,0,0,805,
        806,1,0,0,0,806,808,1,0,0,0,807,805,1,0,0,0,808,809,5,10,0,0,809,
        810,1,0,0,0,810,811,6,25,2,0,811,74,1,0,0,0,812,813,3,43,10,0,813,
        76,1,0,0,0,814,816,7,0,0,0,815,814,1,0,0,0,816,819,1,0,0,0,817,815,
        1,0,0,0,817,818,1,0,0,0,818,820,1,0,0,0,819,817,1,0,0,0,820,821,
        5,35,0,0,821,822,1,0,0,0,822,823,6,27,3,0,823,78,1,0,0,0,824,828,
        3,49,13,0,825,827,7,0,0,0,826,825,1,0,0,0,827,830,1,0,0,0,828,826,
        1,0,0,0,828,829,1,0,0,0,829,831,1,0,0,0,830,828,1,0,0,0,831,833,
        5,58,0,0,832,834,7,0,0,0,833,832,1,0,0,0,834,835,1,0,0,0,835,833,
        1,0,0,0,835,836,1,0,0,0,836,837,1,0,0,0,837,838,6,28,16,0,838,80,
        1,0,0,0,839,843,3,49,13,0,840,842,7,0,0,0,841,840,1,0,0,0,842,845,
        1,0,0,0,843,841,1,0,0,0,843,844,1,0,0,0,844,846,1,0,0,0,845,843,
        1,0,0,0,846,850,5,58,0,0,847,849,7,0,0,0,848,847,1,0,0,0,849,852,
        1,0,0,0,850,848,1,0,0,0,850,851,1,0,0,0,851,853,1,0,0,0,852,850,
        1,0,0,0,853,854,5,10,0,0,854,82,1,0,0,0,855,856,8,1,0,0,856,857,
        1,0,0,0,857,858,6,30,17,0,858,84,1,0,0,0,859,861,8,1,0,0,860,859,
        1,0,0,0,861,862,1,0,0,0,862,860,1,0,0,0,862,863,1,0,0,0,863,86,1,
        0,0,0,864,865,5,10,0,0,865,866,1,0,0,0,866,867,6,32,18,0,867,868,
        6,32,0,0,868,88,1,0,0,0,869,872,3,45,11,0,870,872,3,47,12,0,871,
        869,1,0,0,0,871,870,1,0,0,0,872,873,1,0,0,0,873,874,6,33,19,0,874,
        875,6,33,20,0,875,90,1,0,0,0,876,877,7,10,0,0,877,878,1,0,0,0,878,
        879,6,34,21,0,879,880,6,34,20,0,880,881,6,34,22,0,881,92,1,0,0,0,
        882,883,5,35,0,0,883,884,1,0,0,0,884,885,6,35,23,0,885,886,6,35,
        0,0,886,887,6,35,3,0,887,94,1,0,0,0,888,889,5,10,0,0,889,890,1,0,
        0,0,890,891,6,36,18,0,891,892,6,36,0,0,892,96,1,0,0,0,893,894,8,
        1,0,0,894,895,1,0,0,0,895,896,6,37,24,0,896,897,6,37,20,0,897,98,
        1,0,0,0,898,900,7,0,0,0,899,898,1,0,0,0,900,901,1,0,0,0,901,899,
        1,0,0,0,901,902,1,0,0,0,902,903,1,0,0,0,903,904,5,35,0,0,904,905,
        1,0,0,0,905,906,6,38,23,0,906,907,6,38,0,0,907,908,6,38,3,0,908,
        100,1,0,0,0,909,911,7,0,0,0,910,909,1,0,0,0,911,912,1,0,0,0,912,
        910,1,0,0,0,912,913,1,0,0,0,913,914,1,0,0,0,914,915,6,39,24,0,915,
        102,1,0,0,0,916,918,8,11,0,0,917,916,1,0,0,0,918,919,1,0,0,0,919,
        917,1,0,0,0,919,920,1,0,0,0,920,921,1,0,0,0,921,922,6,40,24,0,922,
        104,1,0,0,0,923,924,5,10,0,0,924,925,1,0,0,0,925,926,6,41,18,0,926,
        927,6,41,0,0,927,106,1,0,0,0,928,931,3,45,11,0,929,931,3,47,12,0,
        930,928,1,0,0,0,930,929,1,0,0,0,931,932,1,0,0,0,932,933,6,42,19,
        0,933,108,1,0,0,0,934,935,7,10,0,0,935,936,1,0,0,0,936,937,6,43,
        21,0,937,938,6,43,22,0,938,110,1,0,0,0,939,940,7,12,0,0,940,941,
        1,0,0,0,941,942,6,44,25,0,942,943,6,44,26,0,943,112,1,0,0,0,944,
        946,8,13,0,0,945,944,1,0,0,0,946,947,1,0,0,0,947,945,1,0,0,0,947,
        948,1,0,0,0,948,949,1,0,0,0,949,950,6,45,24,0,950,114,1,0,0,0,951,
        952,7,14,0,0,952,953,1,0,0,0,953,954,6,46,24,0,954,116,1,0,0,0,955,
        956,5,10,0,0,956,957,1,0,0,0,957,958,6,47,18,0,958,959,6,47,0,0,
        959,118,1,0,0,0,960,961,3,25,1,0,961,962,1,0,0,0,962,963,6,48,1,
        0,963,964,6,48,3,0,964,120,1,0,0,0,965,966,3,27,2,0,966,967,6,49,
        27,0,967,968,1,0,0,0,968,969,6,49,5,0,969,970,6,49,6,0,970,122,1,
        0,0,0,971,972,3,29,3,0,972,973,6,50,28,0,973,974,1,0,0,0,974,975,
        6,50,5,0,975,976,6,50,8,0,976,124,1,0,0,0,977,978,3,31,4,0,978,979,
        1,0,0,0,979,980,6,51,9,0,980,126,1,0,0,0,981,982,3,39,8,0,982,983,
        1,0,0,0,983,984,6,52,10,0,984,128,1,0,0,0,985,986,3,33,5,0,986,987,
        1,0,0,0,987,988,6,53,11,0,988,130,1,0,0,0,989,990,3,41,9,0,990,991,
        1,0,0,0,991,992,6,54,12,0,992,132,1,0,0,0,993,994,3,43,10,0,994,
        995,1,0,0,0,995,996,6,55,13,0,996,134,1,0,0,0,997,998,8,1,0,0,998,
        999,1,0,0,0,999,1000,6,56,14,0,1000,1001,6,56,15,0,1001,136,1,0,
        0,0,1002,1004,8,1,0,0,1003,1002,1,0,0,0,1004,1005,1,0,0,0,1005,1003,
        1,0,0,0,1005,1006,1,0,0,0,1006,1007,1,0,0,0,1007,1008,6,57,29,0,
        1008,138,1,0,0,0,1009,1010,5,10,0,0,1010,1011,1,0,0,0,1011,1012,
        6,58,18,0,1012,1013,6,58,2,0,1013,140,1,0,0,0,1014,1015,3,23,0,0,
        1015,1016,5,96,0,0,1016,1017,5,96,0,0,1017,1018,5,96,0,0,1018,1022,
        1,0,0,0,1019,1021,5,96,0,0,1020,1019,1,0,0,0,1021,1024,1,0,0,0,1022,
        1020,1,0,0,0,1022,1023,1,0,0,0,1023,1028,1,0,0,0,1024,1022,1,0,0,
        0,1025,1027,7,0,0,0,1026,1025,1,0,0,0,1027,1030,1,0,0,0,1028,1026,
        1,0,0,0,1028,1029,1,0,0,0,1029,1031,1,0,0,0,1030,1028,1,0,0,0,1031,
        1032,5,10,0,0,1032,1033,4,59,0,0,1033,1034,1,0,0,0,1034,1035,6,59,
        30,0,1035,1036,6,59,2,0,1036,142,1,0,0,0,1037,1038,5,10,0,0,1038,
        1039,1,0,0,0,1039,1040,6,60,31,0,1040,144,1,0,0,0,1041,1043,8,1,
        0,0,1042,1041,1,0,0,0,1043,1044,1,0,0,0,1044,1042,1,0,0,0,1044,1045,
        1,0,0,0,1045,1046,1,0,0,0,1046,1047,6,61,32,0,1047,146,1,0,0,0,1048,
        1049,3,23,0,0,1049,1050,5,126,0,0,1050,1051,5,126,0,0,1051,1052,
        5,126,0,0,1052,1056,1,0,0,0,1053,1055,5,126,0,0,1054,1053,1,0,0,
        0,1055,1058,1,0,0,0,1056,1054,1,0,0,0,1056,1057,1,0,0,0,1057,1062,
        1,0,0,0,1058,1056,1,0,0,0,1059,1061,7,0,0,0,1060,1059,1,0,0,0,1061,
        1064,1,0,0,0,1062,1060,1,0,0,0,1062,1063,1,0,0,0,1063,1065,1,0,0,
        0,1064,1062,1,0,0,0,1065,1066,5,10,0,0,1066,1067,4,62,1,0,1067,1068,
        1,0,0,0,1068,1069,6,62,30,0,1069,1070,6,62,2,0,1070,148,1,0,0,0,
        1071,1072,5,10,0,0,1072,1073,1,0,0,0,1073,1074,6,63,31,0,1074,150,
        1,0,0,0,1075,1077,8,1,0,0,1076,1075,1,0,0,0,1077,1078,1,0,0,0,1078,
        1076,1,0,0,0,1078,1079,1,0,0,0,1079,1080,1,0,0,0,1080,1081,6,64,
        32,0,1081,152,1,0,0,0,1082,1083,5,10,0,0,1083,1084,1,0,0,0,1084,
        1085,6,65,18,0,1085,1086,6,65,26,0,1086,154,1,0,0,0,1087,1088,5,
        91,0,0,1088,1089,7,15,0,0,1089,1090,7,16,0,0,1090,1091,7,17,0,0,
        1091,1092,7,17,0,0,1092,1093,7,18,0,0,1093,1094,7,19,0,0,1094,1095,
        7,20,0,0,1095,1096,1,0,0,0,1096,1097,5,58,0,0,1097,1098,5,34,0,0,
        1098,1099,1,0,0,0,1099,1100,6,66,33,0,1100,156,1,0,0,0,1101,1102,
        5,91,0,0,1102,1103,1,0,0,0,1103,1104,6,67,34,0,1104,158,1,0,0,0,
        1105,1106,5,93,0,0,1106,1107,1,0,0,0,1107,1108,6,68,35,0,1108,160,
        1,0,0,0,1109,1110,5,58,0,0,1110,1111,1,0,0,0,1111,1112,6,69,36,0,
        1112,162,1,0,0,0,1113,1114,5,45,0,0,1114,1115,1,0,0,0,1115,1116,
        6,70,37,0,1116,164,1,0,0,0,1117,1118,5,60,0,0,1118,1119,5,33,0,0,
        1119,1120,5,45,0,0,1120,1121,5,45,0,0,1121,1125,1,0,0,0,1122,1124,
        8,1,0,0,1123,1122,1,0,0,0,1124,1127,1,0,0,0,1125,1123,1,0,0,0,1125,
        1126,1,0,0,0,1126,1128,1,0,0,0,1127,1125,1,0,0,0,1128,1129,5,45,
        0,0,1129,1130,5,45,0,0,1130,1131,5,62,0,0,1131,166,1,0,0,0,1132,
        1134,3,51,14,0,1133,1132,1,0,0,0,1134,1137,1,0,0,0,1135,1133,1,0,
        0,0,1135,1136,1,0,0,0,1136,1138,1,0,0,0,1137,1135,1,0,0,0,1138,1139,
        5,89,0,0,1139,1140,5,89,0,0,1140,1141,5,89,0,0,1141,1142,5,89,0,
        0,1142,1143,5,45,0,0,1143,1144,5,77,0,0,1144,1145,5,77,0,0,1145,
        1146,5,45,0,0,1146,1147,5,68,0,0,1147,1148,5,68,0,0,1148,1152,1,
        0,0,0,1149,1151,3,51,14,0,1150,1149,1,0,0,0,1151,1154,1,0,0,0,1152,
        1150,1,0,0,0,1152,1153,1,0,0,0,1153,168,1,0,0,0,1154,1152,1,0,0,
        0,1155,1156,7,19,0,0,1156,1157,7,21,0,0,1157,1158,7,22,0,0,1158,
        1159,7,18,0,0,1159,170,1,0,0,0,1160,1161,7,23,0,0,1161,1162,7,24,
        0,0,1162,1163,7,25,0,0,1163,172,1,0,0,0,1164,1165,7,21,0,0,1165,
        1166,7,19,0,0,1166,1167,7,22,0,0,1167,174,1,0,0,0,1168,1169,7,22,
        0,0,1169,1170,7,23,0,0,1170,1171,7,18,0,0,1171,1172,7,20,0,0,1172,
        176,1,0,0,0,1173,1174,7,15,0,0,1174,1175,7,16,0,0,1175,1176,7,17,
        0,0,1176,1177,7,26,0,0,1177,178,1,0,0,0,1178,1180,5,64,0,0,1179,
        1181,7,27,0,0,1180,1179,1,0,0,0,1181,1182,1,0,0,0,1182,1180,1,0,
        0,0,1182,1183,1,0,0,0,1183,1184,1,0,0,0,1184,1185,5,47,0,0,1185,
        180,1,0,0,0,1186,1188,7,3,0,0,1187,1186,1,0,0,0,1188,1189,1,0,0,
        0,1189,1187,1,0,0,0,1189,1190,1,0,0,0,1190,1191,1,0,0,0,1191,1192,
        6,79,38,0,1192,182,1,0,0,0,1193,1195,7,28,0,0,1194,1193,1,0,0,0,
        1195,1196,1,0,0,0,1196,1194,1,0,0,0,1196,1197,1,0,0,0,1197,1198,
        1,0,0,0,1198,1199,6,80,39,0,1199,184,1,0,0,0,1200,1202,7,29,0,0,
        1201,1200,1,0,0,0,1202,1205,1,0,0,0,1203,1201,1,0,0,0,1203,1204,
        1,0,0,0,1204,1206,1,0,0,0,1205,1203,1,0,0,0,1206,1210,5,95,0,0,1207,
        1209,7,29,0,0,1208,1207,1,0,0,0,1209,1212,1,0,0,0,1210,1208,1,0,
        0,0,1210,1211,1,0,0,0,1211,186,1,0,0,0,1212,1210,1,0,0,0,1213,1215,
        3,51,14,0,1214,1213,1,0,0,0,1215,1216,1,0,0,0,1216,1214,1,0,0,0,
        1216,1217,1,0,0,0,1217,188,1,0,0,0,1218,1220,7,30,0,0,1219,1218,
        1,0,0,0,1220,1221,1,0,0,0,1221,1219,1,0,0,0,1221,1222,1,0,0,0,1222,
        1223,1,0,0,0,1223,1224,6,83,40,0,1224,190,1,0,0,0,1225,1226,9,0,
        0,0,1226,1227,1,0,0,0,1227,1228,6,84,41,0,1228,192,1,0,0,0,1229,
        1233,8,4,0,0,1230,1231,5,92,0,0,1231,1233,8,1,0,0,1232,1229,1,0,
        0,0,1232,1230,1,0,0,0,1233,1234,1,0,0,0,1234,1232,1,0,0,0,1234,1235,
        1,0,0,0,1235,1236,1,0,0,0,1236,1237,6,85,42,0,1237,194,1,0,0,0,1238,
        1239,5,92,0,0,1239,1240,1,0,0,0,1240,1241,6,86,42,0,1241,196,1,0,
        0,0,1242,1243,5,34,0,0,1243,1244,1,0,0,0,1244,1245,6,87,43,0,1245,
        1246,6,87,26,0,1246,198,1,0,0,0,1247,1248,5,10,0,0,1248,1249,1,0,
        0,0,1249,1250,6,88,18,0,1250,1251,6,88,26,0,1251,1252,6,88,26,0,
        1252,200,1,0,0,0,1253,1254,5,91,0,0,1254,1255,1,0,0,0,1255,1256,
        6,89,34,0,1256,202,1,0,0,0,1257,1258,5,93,0,0,1258,1259,1,0,0,0,
        1259,1260,6,90,35,0,1260,204,1,0,0,0,1261,1262,5,58,0,0,1262,1263,
        1,0,0,0,1263,1264,6,91,36,0,1264,206,1,0,0,0,1265,1266,5,45,0,0,
        1266,1267,1,0,0,0,1267,1268,6,92,37,0,1268,208,1,0,0,0,1269,1270,
        5,46,0,0,1270,1271,1,0,0,0,1271,1272,6,93,44,0,1272,210,1,0,0,0,
        1273,1274,5,115,0,0,1274,1275,5,110,0,0,1275,1276,5,97,0,0,1276,
        1277,5,107,0,0,1277,1278,5,101,0,0,1278,1279,5,95,0,0,1279,1280,
        5,99,0,0,1280,1281,5,97,0,0,1281,1282,5,115,0,0,1282,1283,5,101,
        0,0,1283,212,1,0,0,0,1284,1285,5,107,0,0,1285,1286,5,101,0,0,1286,
        1287,5,98,0,0,1287,1288,5,97,0,0,1288,1289,5,98,0,0,1289,1290,5,
        45,0,0,1290,1291,5,99,0,0,1291,1292,5,97,0,0,1292,1293,5,115,0,0,
        1293,1294,5,101,0,0,1294,214,1,0,0,0,1295,1296,5,99,0,0,1296,1297,
        5,97,0,0,1297,1298,5,109,0,0,1298,1299,5,101,0,0,1299,1300,5,108,
        0,0,1300,1301,5,67,0,0,1301,1302,5,97,0,0,1302,1303,5,115,0,0,1303,
        1304,5,101,0,0,1304,216,1,0,0,0,1305,1306,5,80,0,0,1306,1307,5,97,
        0,0,1307,1308,5,115,0,0,1308,1309,5,99,0,0,1309,1310,5,97,0,0,1310,
        1311,5,108,0,0,1311,1312,5,67,0,0,1312,1313,5,97,0,0,1313,1314,5,
        115,0,0,1314,1315,5,101,0,0,1315,218,1,0,0,0,1316,1317,5,102,0,0,
        1317,1318,5,105,0,0,1318,1319,5,108,0,0,1319,1320,5,101,0,0,1320,
        1321,5,110,0,0,1321,1322,5,97,0,0,1322,1323,5,109,0,0,1323,1324,
        5,101,0,0,1324,220,1,0,0,0,1325,1326,5,99,0,0,1326,1327,5,97,0,0,
        1327,1328,5,115,0,0,1328,1329,5,101,0,0,1329,222,1,0,0,0,1330,1331,
        7,15,0,0,1331,1332,7,19,0,0,1332,1333,7,18,0,0,1333,1334,7,24,0,
        0,1334,1335,7,18,0,0,1335,1336,7,20,0,0,1336,1337,7,31,0,0,1337,
        1338,7,18,0,0,1338,224,1,0,0,0,1339,1340,7,32,0,0,1340,1341,7,25,
        0,0,1341,1342,7,19,0,0,1342,1343,7,33,0,0,1343,1344,7,16,0,0,1344,
        1345,7,17,0,0,1345,226,1,0,0,0,1346,1347,7,34,0,0,1347,1348,7,16,
        0,0,1348,1349,7,22,0,0,1349,1350,7,21,0,0,1350,1351,7,18,0,0,1351,
        228,1,0,0,0,1352,1353,7,31,0,0,1353,1354,7,25,0,0,1354,1355,7,21,
        0,0,1355,1356,7,20,0,0,1356,1357,7,17,0,0,1357,230,1,0,0,0,1358,
        1359,7,19,0,0,1359,1360,7,16,0,0,1360,1361,7,20,0,0,1361,1362,7,
        35,0,0,1362,1363,7,18,0,0,1363,232,1,0,0,0,1364,1365,7,25,0,0,1365,
        1366,7,19,0,0,1366,1367,7,36,0,0,1367,1368,7,18,0,0,1368,1369,7,
        19,0,0,1369,234,1,0,0,0,1370,1371,7,23,0,0,1371,1372,7,25,0,0,1372,
        236,1,0,0,0,1373,1374,7,31,0,0,1374,1375,7,25,0,0,1375,1376,7,20,
        0,0,1376,1377,7,17,0,0,1377,1378,7,18,0,0,1378,1379,7,20,0,0,1379,
        1380,7,17,0,0,1380,238,1,0,0,0,1381,1382,7,15,0,0,1382,1383,7,16,
        0,0,1383,1384,7,17,0,0,1384,1385,7,17,0,0,1385,1386,7,18,0,0,1386,
        1387,7,19,0,0,1387,1388,7,20,0,0,1388,240,1,0,0,0,1389,1390,7,19,
        0,0,1390,1391,7,18,0,0,1391,1392,7,15,0,0,1392,1393,7,18,0,0,1393,
        1394,7,16,0,0,1394,1395,7,17,0,0,1395,1396,5,45,0,0,1396,1397,7,
        19,0,0,1397,1398,7,21,0,0,1398,1399,7,22,0,0,1399,1400,7,18,0,0,
        1400,1401,7,24,0,0,1401,242,1,0,0,0,1402,1403,7,21,0,0,1403,1404,
        7,20,0,0,1404,1405,7,23,0,0,1405,1406,7,37,0,0,1406,1407,7,21,0,
        0,1407,1408,7,18,0,0,1408,1409,5,45,0,0,1409,1410,7,26,0,0,1410,
        1411,7,18,0,0,1411,1412,7,16,0,0,1412,1413,7,36,0,0,1413,1414,7,
        23,0,0,1414,1415,7,20,0,0,1415,1416,7,35,0,0,1416,1417,7,24,0,0,
        1417,1418,5,45,0,0,1418,1419,7,20,0,0,1419,1420,7,16,0,0,1420,1421,
        7,33,0,0,1421,1422,7,18,0,0,1422,1423,7,24,0,0,1423,244,1,0,0,0,
        1424,1425,7,32,0,0,1425,1426,7,19,0,0,1426,1427,7,25,0,0,1427,1428,
        7,20,0,0,1428,1429,7,17,0,0,1429,1430,7,33,0,0,1430,1431,7,16,0,
        0,1431,1432,7,17,0,0,1432,1433,7,17,0,0,1433,1434,7,18,0,0,1434,
        1435,7,19,0,0,1435,246,1,0,0,0,1436,1437,7,17,0,0,1437,1438,7,25,
        0,0,1438,1439,7,31,0,0,1439,248,1,0,0,0,1440,1441,7,19,0,0,1441,
        1442,7,18,0,0,1442,1443,7,37,0,0,1443,1444,7,21,0,0,1444,1445,7,
        23,0,0,1445,1446,7,19,0,0,1446,1447,7,18,0,0,1447,1448,7,36,0,0,
        1448,250,1,0,0,0,1449,1450,7,25,0,0,1450,1451,7,15,0,0,1451,1452,
        7,17,0,0,1452,1453,7,23,0,0,1453,1454,7,25,0,0,1454,1455,7,20,0,
        0,1455,1456,7,16,0,0,1456,1457,7,22,0,0,1457,252,1,0,0,0,1458,1459,
        7,17,0,0,1459,1460,7,18,0,0,1460,1461,7,33,0,0,1461,1462,7,15,0,
        0,1462,1463,7,22,0,0,1463,1464,7,16,0,0,1464,1465,7,17,0,0,1465,
        1466,7,18,0,0,1466,1467,5,45,0,0,1467,1468,7,25,0,0,1468,1469,7,
        20,0,0,1469,1470,7,22,0,0,1470,1471,7,38,0,0,1471,254,1,0,0,0,1472,
        1473,7,18,0,0,1473,1474,7,22,0,0,1474,1475,7,18,0,0,1475,1476,7,
        33,0,0,1476,1477,7,18,0,0,1477,1478,7,20,0,0,1478,1479,7,17,0,0,
        1479,1480,7,24,0,0,1480,256,1,0,0,0,1481,1482,7,24,0,0,1482,1483,
        7,20,0,0,1483,1484,7,16,0,0,1484,1485,7,39,0,0,1485,1486,7,18,0,
        0,1486,1487,5,95,0,0,1487,1488,7,31,0,0,1488,1489,7,16,0,0,1489,
        1490,7,24,0,0,1490,1491,7,18,0,0,1491,258,1,0,0,0,1492,1493,7,39,
        0,0,1493,1494,7,18,0,0,1494,1495,7,40,0,0,1495,1496,7,16,0,0,1496,
        1497,7,40,0,0,1497,1498,5,45,0,0,1498,1499,7,31,0,0,1499,1500,7,
        16,0,0,1500,1501,7,24,0,0,1501,1502,7,18,0,0,1502,260,1,0,0,0,1503,
        1504,7,32,0,0,1504,1505,7,23,0,0,1505,1506,7,22,0,0,1506,1507,7,
        18,0,0,1507,1508,7,20,0,0,1508,1509,7,16,0,0,1509,1510,7,33,0,0,
        1510,1511,7,18,0,0,1511,262,1,0,0,0,1512,1513,7,24,0,0,1513,1514,
        7,18,0,0,1514,1515,7,33,0,0,1515,1516,7,34,0,0,1516,1517,7,18,0,
        0,1517,1518,7,19,0,0,1518,264,1,0,0,0,1519,1520,7,36,0,0,1520,1521,
        7,16,0,0,1521,1522,7,17,0,0,1522,1523,7,18,0,0,1523,266,1,0,0,0,
        1524,1525,7,33,0,0,1525,1526,7,23,0,0,1526,1527,7,20,0,0,1527,268,
        1,0,0,0,1528,1529,7,33,0,0,1529,1530,7,16,0,0,1530,1531,7,41,0,0,
        1531,270,1,0,0,0,1532,1533,7,16,0,0,1533,1534,7,24,0,0,1534,1535,
        7,31,0,0,1535,1536,7,18,0,0,1536,1537,7,20,0,0,1537,1538,7,36,0,
        0,1538,1539,7,23,0,0,1539,1540,7,20,0,0,1540,1541,7,35,0,0,1541,
        272,1,0,0,0,1542,1543,7,18,0,0,1543,1544,7,41,0,0,1544,1545,7,23,
        0,0,1545,1546,7,24,0,0,1546,1547,7,17,0,0,1547,1548,7,24,0,0,1548,
        274,1,0,0,0,1549,1550,7,20,0,0,1550,1551,7,25,0,0,1551,1552,7,20,
        0,0,1552,1553,5,45,0,0,1553,1554,7,18,0,0,1554,1555,7,33,0,0,1555,
        1556,7,15,0,0,1556,1557,7,17,0,0,1557,1558,7,38,0,0,1558,276,1,0,
        0,0,1559,1560,7,17,0,0,1560,1561,7,16,0,0,1561,1562,7,40,0,0,1562,
        1563,7,22,0,0,1563,1564,7,18,0,0,1564,278,1,0,0,0,1565,1566,7,22,
        0,0,1566,1567,7,23,0,0,1567,1568,7,24,0,0,1568,1569,7,17,0,0,1569,
        280,1,0,0,0,1570,1571,7,33,0,0,1571,1572,7,23,0,0,1572,1573,7,20,
        0,0,1573,1574,5,45,0,0,1574,1575,7,22,0,0,1575,1576,7,23,0,0,1576,
        1577,7,20,0,0,1577,1578,7,18,0,0,1578,1579,7,24,0,0,1579,282,1,0,
        0,0,1580,1581,7,33,0,0,1581,1582,7,16,0,0,1582,1583,7,41,0,0,1583,
        1584,5,45,0,0,1584,1585,7,22,0,0,1585,1586,7,23,0,0,1586,1587,7,
        20,0,0,1587,1588,7,18,0,0,1588,1589,7,24,0,0,1589,284,1,0,0,0,1590,
        1591,7,24,0,0,1591,1592,7,21,0,0,1592,1593,7,40,0,0,1593,1594,7,
        26,0,0,1594,1595,7,18,0,0,1595,1596,7,16,0,0,1596,1597,7,36,0,0,
        1597,1598,7,23,0,0,1598,1599,7,20,0,0,1599,1600,7,35,0,0,1600,1601,
        7,24,0,0,1601,286,1,0,0,0,1602,1603,7,36,0,0,1603,1604,7,23,0,0,
        1604,1605,7,24,0,0,1605,1606,7,16,0,0,1606,1607,7,22,0,0,1607,1608,
        7,22,0,0,1608,1609,7,25,0,0,1609,1610,7,42,0,0,1610,288,1,0,0,0,
        1611,1612,7,20,0,0,1612,1613,7,25,0,0,1613,1614,5,45,0,0,1614,1615,
        7,18,0,0,1615,1616,7,41,0,0,1616,1617,7,17,0,0,1617,1618,7,19,0,
        0,1618,1619,7,16,0,0,1619,290,1,0,0,0,1620,1621,7,24,0,0,1621,1622,
        7,16,0,0,1622,1623,7,33,0,0,1623,1624,7,18,0,0,1624,1625,5,45,0,
        0,1625,1626,7,22,0,0,1626,1627,7,18,0,0,1627,1628,7,34,0,0,1628,
        1629,7,18,0,0,1629,1630,7,22,0,0,1630,292,1,0,0,0,1631,1632,7,36,
        0,0,1632,1633,7,18,0,0,1633,1634,7,24,0,0,1634,1635,7,31,0,0,1635,
        1636,7,18,0,0,1636,1637,7,20,0,0,1637,1638,7,36,0,0,1638,1639,7,
        23,0,0,1639,1640,7,20,0,0,1640,1641,7,35,0,0,1641,294,1,0,0,0,1642,
        1643,7,32,0,0,1643,1644,7,23,0,0,1644,1645,7,19,0,0,1645,1646,7,
        24,0,0,1646,1647,7,17,0,0,1647,296,1,0,0,0,1648,1649,7,20,0,0,1649,
        1650,7,21,0,0,1650,1651,7,33,0,0,1651,1652,7,40,0,0,1652,1653,7,
        18,0,0,1653,1654,7,19,0,0,1654,298,1,0,0,0,1655,1656,7,36,0,0,1656,
        1657,7,18,0,0,1657,1658,7,15,0,0,1658,1659,7,17,0,0,1659,1660,7,
        26,0,0,1660,300,1,0,0,0,1661,1662,7,32,0,0,1662,1663,7,19,0,0,1663,
        1664,7,25,0,0,1664,1665,7,33,0,0,1665,302,1,0,0,0,1666,1667,7,31,
        0,0,1667,1668,7,25,0,0,1668,1669,7,20,0,0,1669,1670,7,36,0,0,1670,
        1671,7,23,0,0,1671,1672,7,17,0,0,1672,1673,7,23,0,0,1673,1674,7,
        25,0,0,1674,1675,7,20,0,0,1675,1676,7,16,0,0,1676,1677,7,22,0,0,
        1677,1678,5,58,0,0,1678,1679,1,0,0,0,1679,1680,6,140,45,0,1680,304,
        1,0,0,0,1681,1682,7,31,0,0,1682,1683,7,25,0,0,1683,1684,7,20,0,0,
        1684,1685,7,24,0,0,1685,1686,7,17,0,0,1686,1687,7,16,0,0,1687,1688,
        7,20,0,0,1688,1689,7,17,0,0,1689,1690,5,58,0,0,1690,1691,1,0,0,0,
        1691,1692,6,141,45,0,1692,306,1,0,0,0,1693,1694,7,24,0,0,1694,1695,
        7,31,0,0,1695,1696,7,26,0,0,1696,1697,7,18,0,0,1697,1698,7,33,0,
        0,1698,1699,7,18,0,0,1699,1700,5,58,0,0,1700,1701,1,0,0,0,1701,1702,
        6,142,46,0,1702,308,1,0,0,0,1703,1704,5,34,0,0,1704,1705,1,0,0,0,
        1705,1706,6,143,47,0,1706,310,1,0,0,0,1707,1709,7,3,0,0,1708,1707,
        1,0,0,0,1709,1710,1,0,0,0,1710,1708,1,0,0,0,1710,1711,1,0,0,0,1711,
        1712,1,0,0,0,1712,1713,6,144,38,0,1713,312,1,0,0,0,1714,1716,7,29,
        0,0,1715,1714,1,0,0,0,1716,1717,1,0,0,0,1717,1715,1,0,0,0,1717,1718,
        1,0,0,0,1718,1719,1,0,0,0,1719,1720,6,145,39,0,1720,314,1,0,0,0,
        1721,1723,7,30,0,0,1722,1721,1,0,0,0,1723,1724,1,0,0,0,1724,1722,
        1,0,0,0,1724,1725,1,0,0,0,1725,1726,1,0,0,0,1726,1727,6,146,40,0,
        1727,316,1,0,0,0,1728,1729,9,0,0,0,1729,1730,1,0,0,0,1730,1731,6,
        147,41,0,1731,318,1,0,0,0,1732,1734,8,43,0,0,1733,1732,1,0,0,0,1734,
        1735,1,0,0,0,1735,1733,1,0,0,0,1735,1736,1,0,0,0,1736,320,1,0,0,
        0,1737,1738,5,93,0,0,1738,1739,1,0,0,0,1739,1740,6,149,35,0,1740,
        1741,6,149,26,0,1741,322,1,0,0,0,1742,1744,7,44,0,0,1743,1742,1,
        0,0,0,1744,1745,1,0,0,0,1745,1743,1,0,0,0,1745,1746,1,0,0,0,1746,
        324,1,0,0,0,1747,1748,5,93,0,0,1748,1749,1,0,0,0,1749,1750,6,151,
        35,0,1750,1751,6,151,26,0,1751,326,1,0,0,0,1752,1753,9,0,0,0,1753,
        1754,1,0,0,0,1754,1755,6,152,41,0,1755,328,1,0,0,0,1756,1757,5,123,
        0,0,1757,1758,5,123,0,0,1758,330,1,0,0,0,1759,1760,5,125,0,0,1760,
        1761,5,125,0,0,1761,332,1,0,0,0,1762,1768,5,123,0,0,1763,1767,8,
        45,0,0,1764,1765,5,92,0,0,1765,1767,8,1,0,0,1766,1763,1,0,0,0,1766,
        1764,1,0,0,0,1767,1770,1,0,0,0,1768,1766,1,0,0,0,1768,1769,1,0,0,
        0,1769,1771,1,0,0,0,1770,1768,1,0,0,0,1771,1772,5,125,0,0,1772,334,
        1,0,0,0,1773,1774,5,123,0,0,1774,336,1,0,0,0,1775,1776,5,125,0,0,
        1776,338,1,0,0,0,1777,1778,5,92,0,0,1778,1779,8,1,0,0,1779,340,1,
        0,0,0,1780,1782,8,45,0,0,1781,1780,1,0,0,0,1782,1783,1,0,0,0,1783,
        1781,1,0,0,0,1783,1784,1,0,0,0,1784,342,1,0,0,0,1785,1786,5,34,0,
        0,1786,1787,1,0,0,0,1787,1788,6,160,26,0,1788,344,1,0,0,0,1789,1790,
        9,0,0,0,1790,346,1,0,0,0,1791,1792,5,60,0,0,1792,1793,5,33,0,0,1793,
        1794,5,45,0,0,1794,1795,5,45,0,0,1795,348,1,0,0,0,1796,1797,5,45,
        0,0,1797,1798,5,45,0,0,1798,1799,5,62,0,0,1799,350,1,0,0,0,1800,
        1802,5,96,0,0,1801,1800,1,0,0,0,1802,1803,1,0,0,0,1803,1801,1,0,
        0,0,1803,1804,1,0,0,0,1804,352,1,0,0,0,1805,1806,5,10,0,0,1806,1807,
        1,0,0,0,1807,1808,6,165,18,0,1808,354,1,0,0,0,1809,1811,8,46,0,0,
        1810,1809,1,0,0,0,1811,1812,1,0,0,0,1812,1810,1,0,0,0,1812,1813,
        1,0,0,0,1813,356,1,0,0,0,1814,1815,7,47,0,0,1815,358,1,0,0,0,1816,
        1817,7,33,0,0,1817,1818,7,36,0,0,1818,1819,5,45,0,0,1819,1820,7,
        17,0,0,1820,1821,7,18,0,0,1821,1822,7,33,0,0,1822,1823,7,15,0,0,
        1823,1824,7,22,0,0,1824,1825,7,16,0,0,1825,1826,7,17,0,0,1826,1827,
        7,18,0,0,1827,1828,5,45,0,0,1828,1829,7,22,0,0,1829,1830,7,23,0,
        0,1830,1831,7,20,0,0,1831,1832,7,17,0,0,1832,360,1,0,0,0,1833,1834,
        7,36,0,0,1834,1835,7,23,0,0,1835,1836,7,24,0,0,1836,1837,7,16,0,
        0,1837,1838,7,40,0,0,1838,1839,7,22,0,0,1839,1840,7,18,0,0,1840,
        362,1,0,0,0,1841,1842,7,36,0,0,1842,1843,7,23,0,0,1843,1844,7,24,
        0,0,1844,1845,7,16,0,0,1845,1846,7,40,0,0,1846,1847,7,22,0,0,1847,
        1848,7,18,0,0,1848,1849,5,45,0,0,1849,1850,7,22,0,0,1850,1851,7,
        23,0,0,1851,1852,7,20,0,0,1852,1853,7,18,0,0,1853,364,1,0,0,0,1854,
        1855,7,36,0,0,1855,1856,7,23,0,0,1856,1857,7,24,0,0,1857,1858,7,
        16,0,0,1858,1859,7,40,0,0,1859,1860,7,22,0,0,1860,1861,7,18,0,0,
        1861,1862,5,45,0,0,1862,1863,7,20,0,0,1863,1864,7,18,0,0,1864,1865,
        7,41,0,0,1865,1866,7,17,0,0,1866,1867,5,45,0,0,1867,1868,7,22,0,
        0,1868,1869,7,23,0,0,1869,1870,7,20,0,0,1870,1871,7,18,0,0,1871,
        366,1,0,0,0,1872,1873,7,36,0,0,1873,1874,7,23,0,0,1874,1875,7,24,
        0,0,1875,1876,7,16,0,0,1876,1877,7,40,0,0,1877,1878,7,22,0,0,1878,
        1879,7,18,0,0,1879,1880,5,45,0,0,1880,1881,7,32,0,0,1881,1882,7,
        23,0,0,1882,1883,7,22,0,0,1883,1884,7,18,0,0,1884,368,1,0,0,0,1885,
        1886,7,40,0,0,1886,1887,7,18,0,0,1887,1888,7,35,0,0,1888,1889,7,
        23,0,0,1889,1890,7,20,0,0,1890,370,1,0,0,0,1891,1892,7,18,0,0,1892,
        1893,7,20,0,0,1893,1894,7,36,0,0,1894,372,1,0,0,0,1895,1896,5,45,
        0,0,1896,1897,5,45,0,0,1897,1905,1,0,0,0,1898,1902,7,48,0,0,1899,
        1901,8,1,0,0,1900,1899,1,0,0,0,1901,1904,1,0,0,0,1902,1900,1,0,0,
        0,1902,1903,1,0,0,0,1903,1906,1,0,0,0,1904,1902,1,0,0,0,1905,1898,
        1,0,0,0,1905,1906,1,0,0,0,1906,374,1,0,0,0,1907,1908,5,44,0,0,1908,
        376,1,0,0,0,1909,1911,7,0,0,0,1910,1909,1,0,0,0,1911,1912,1,0,0,
        0,1912,1910,1,0,0,0,1912,1913,1,0,0,0,1913,1914,1,0,0,0,1914,1915,
        6,177,40,0,1915,378,1,0,0,0,1916,1918,8,49,0,0,1917,1916,1,0,0,0,
        1918,1919,1,0,0,0,1919,1917,1,0,0,0,1919,1920,1,0,0,0,1920,380,1,
        0,0,0,1921,1922,3,43,10,0,1922,382,1,0,0,0,1923,1924,3,39,8,0,1924,
        384,1,0,0,0,1925,1926,3,37,7,0,1926,1930,5,62,0,0,1927,1929,8,1,
        0,0,1928,1927,1,0,0,0,1929,1932,1,0,0,0,1930,1928,1,0,0,0,1930,1931,
        1,0,0,0,1931,1933,1,0,0,0,1932,1930,1,0,0,0,1933,1934,5,10,0,0,1934,
        386,1,0,0,0,1935,1936,3,37,7,0,1936,1937,5,60,0,0,1937,1938,5,33,
        0,0,1938,1939,5,45,0,0,1939,1940,5,45,0,0,1940,1944,1,0,0,0,1941,
        1943,8,1,0,0,1942,1941,1,0,0,0,1943,1946,1,0,0,0,1944,1942,1,0,0,
        0,1944,1945,1,0,0,0,1945,1947,1,0,0,0,1946,1944,1,0,0,0,1947,1948,
        5,10,0,0,1948,388,1,0,0,0,1949,1951,7,0,0,0,1950,1949,1,0,0,0,1951,
        1952,1,0,0,0,1952,1950,1,0,0,0,1952,1953,1,0,0,0,1953,1954,1,0,0,
        0,1954,1955,6,183,48,0,1955,390,1,0,0,0,1956,1957,7,2,0,0,1957,1958,
        1,0,0,0,1958,1959,6,184,49,0,1959,1960,6,184,50,0,1960,392,1,0,0,
        0,1961,1962,3,35,6,0,1962,1963,5,46,0,0,1963,1964,1,0,0,0,1964,1965,
        6,185,51,0,1965,1966,6,185,50,0,1966,394,1,0,0,0,1967,1968,8,1,0,
        0,1968,1969,1,0,0,0,1969,1970,6,186,52,0,1970,1971,6,186,53,0,1971,
        396,1,0,0,0,1972,1973,7,2,0,0,1973,1974,1,0,0,0,1974,1975,6,187,
        50,0,1975,398,1,0,0,0,1976,1977,3,35,6,0,1977,1978,5,46,0,0,1978,
        1979,1,0,0,0,1979,1980,6,188,50,0,1980,400,1,0,0,0,1981,1982,5,10,
        0,0,1982,1983,1,0,0,0,1983,1984,6,189,18,0,1984,1985,6,189,54,0,
        1985,402,1,0,0,0,1986,1987,8,1,0,0,1987,1988,1,0,0,0,1988,1989,6,
        190,52,0,1989,1990,6,190,53,0,1990,404,1,0,0,0,1991,1993,7,0,0,0,
        1992,1991,1,0,0,0,1993,1994,1,0,0,0,1994,1992,1,0,0,0,1994,1995,
        1,0,0,0,1995,1996,1,0,0,0,1996,1997,6,191,55,0,1997,406,1,0,0,0,
        1998,1999,5,10,0,0,1999,2000,1,0,0,0,2000,2001,6,192,18,0,2001,2002,
        6,192,54,0,2002,408,1,0,0,0,2003,2004,8,11,0,0,2004,2005,1,0,0,0,
        2005,2006,6,193,52,0,2006,2007,6,193,53,0,2007,410,1,0,0,0,2008,
        2010,8,1,0,0,2009,2008,1,0,0,0,2010,2011,1,0,0,0,2011,2009,1,0,0,
        0,2011,2012,1,0,0,0,2012,412,1,0,0,0,2013,2014,5,10,0,0,2014,2015,
        1,0,0,0,2015,2016,6,195,18,0,2016,2017,6,195,54,0,2017,414,1,0,0,
        0,2018,2019,5,91,0,0,2019,2020,7,50,0,0,2020,2022,5,93,0,0,2021,
        2023,7,0,0,0,2022,2021,1,0,0,0,2023,2024,1,0,0,0,2024,2022,1,0,0,
        0,2024,2025,1,0,0,0,2025,416,1,0,0,0,2026,2027,5,91,0,0,2027,2028,
        7,50,0,0,2028,2029,5,93,0,0,2029,2030,5,10,0,0,2030,2031,1,0,0,0,
        2031,2032,6,197,54,0,2032,418,1,0,0,0,2033,2034,5,92,0,0,2034,2035,
        8,1,0,0,2035,420,1,0,0,0,2036,2037,5,92,0,0,2037,422,1,0,0,0,2038,
        2040,5,96,0,0,2039,2038,1,0,0,0,2040,2041,1,0,0,0,2041,2039,1,0,
        0,0,2041,2042,1,0,0,0,2042,424,1,0,0,0,2043,2044,5,33,0,0,2044,2045,
        5,91,0,0,2045,426,1,0,0,0,2046,2047,5,60,0,0,2047,2048,7,16,0,0,
        2048,428,1,0,0,0,2049,2050,5,91,0,0,2050,430,1,0,0,0,2051,2052,5,
        93,0,0,2052,432,1,0,0,0,2053,2054,5,40,0,0,2054,434,1,0,0,0,2055,
        2056,5,41,0,0,2056,436,1,0,0,0,2057,2058,5,60,0,0,2058,438,1,0,0,
        0,2059,2060,5,62,0,0,2060,440,1,0,0,0,2061,2062,5,33,0,0,2062,442,
        1,0,0,0,2063,2065,7,0,0,0,2064,2063,1,0,0,0,2065,2066,1,0,0,0,2066,
        2064,1,0,0,0,2066,2067,1,0,0,0,2067,444,1,0,0,0,2068,2070,8,51,0,
        0,2069,2068,1,0,0,0,2070,2071,1,0,0,0,2071,2069,1,0,0,0,2071,2072,
        1,0,0,0,2072,446,1,0,0,0,2073,2074,5,10,0,0,2074,2075,1,0,0,0,2075,
        2076,6,212,18,0,2076,2077,6,212,54,0,2077,448,1,0,0,0,132,0,1,2,
        3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,452,454,456,
        460,463,466,469,472,477,487,493,504,510,516,523,530,538,545,550,
        555,562,565,568,571,574,577,580,583,588,590,592,599,606,612,618,
        625,631,637,644,650,652,657,665,676,686,694,703,705,714,716,727,
        729,732,743,805,817,828,835,843,850,862,871,901,912,919,930,947,
        1005,1022,1028,1044,1056,1062,1078,1125,1135,1152,1182,1189,1196,
        1203,1210,1216,1221,1232,1234,1710,1717,1724,1735,1745,1766,1768,
        1783,1803,1812,1902,1905,1912,1919,1930,1944,1952,1994,2011,2024,
        2041,2066,2071,56,2,1,0,7,11,0,2,6,0,5,10,0,1,17,0,7,12,0,2,8,0,
        1,18,1,2,9,0,7,16,0,7,29,0,7,17,0,7,18,0,7,19,0,7,20,0,2,7,0,2,3,
        0,2,2,0,7,1,0,7,22,0,2,4,0,7,24,0,5,5,0,7,26,0,7,23,0,7,25,0,4,0,
        0,1,49,2,1,50,3,7,21,0,7,15,0,7,13,0,7,14,0,5,11,0,7,2,0,7,3,0,7,
        4,0,7,5,0,7,9,0,7,10,0,7,7,0,7,8,0,7,27,0,7,28,0,7,6,0,5,13,0,5,
        14,0,5,15,0,2,19,0,7,130,0,2,20,0,7,131,0,7,133,0,2,21,0,2,18,0,
        2,22,0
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