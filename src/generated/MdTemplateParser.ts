
import * as antlr from "antlr4ng";
import { Token } from "antlr4ng";

import { MdTemplateParserListener } from "./MdTemplateParserListener.js";
import { MdTemplateParserVisitor } from "./MdTemplateParserVisitor.js";

// for running tests with parameters, TODO: discuss strategy for typed parameters in CI
// eslint-disable-next-line no-unused-vars
type int = number;


export class MdTemplateParser extends antlr.Parser {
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
    public static readonly START = 101;
    public static readonly SKIP_WORD = 102;
    public static readonly CONDITIONAL_ARG = 103;
    public static readonly CONSTANT_ARG = 104;
    public static readonly SCHEME_ARG = 105;
    public static readonly PATTERN_QUOTE = 106;
    public static readonly FREE_TEXT = 107;
    public static readonly SCHEME_TEXT = 108;
    public static readonly PAT_LBRACE2 = 109;
    public static readonly PAT_RBRACE2 = 110;
    public static readonly PAT_PLACEHOLDER = 111;
    public static readonly PAT_LBRACE = 112;
    public static readonly PAT_RBRACE = 113;
    public static readonly PAT_ESCAPE = 114;
    public static readonly PAT_TEXT = 115;
    public static readonly PAT_END = 116;
    public static readonly PAT_STRAY = 117;
    public static readonly SCAN_OPEN = 118;
    public static readonly SCAN_CLOSE = 119;
    public static readonly SCAN_TICKS = 120;
    public static readonly SCAN_TEXT = 121;
    public static readonly SCAN_CHAR = 122;
    public static readonly DIR_KEYWORD = 123;
    public static readonly DIR_DISABLE = 124;
    public static readonly DIR_DISABLE_LINE = 125;
    public static readonly DIR_DISABLE_NEXT_LINE = 126;
    public static readonly DIR_DISABLE_FILE = 127;
    public static readonly DIR_BEGIN = 128;
    public static readonly DIR_END = 129;
    public static readonly DIR_REASON = 130;
    public static readonly DIR_COMMA = 131;
    public static readonly DIR_WORD = 132;
    public static readonly LIST_BLANK = 133;
    public static readonly LIST_BREAK = 134;
    public static readonly LIST_QUOTE = 135;
    public static readonly LIST_COMMENT = 136;
    public static readonly LIST_INDENT = 137;
    public static readonly LIST_BULLET = 138;
    public static readonly LIST_ORDINAL = 139;
    public static readonly LIST_SPACE = 140;
    public static readonly LIST_TEXT = 141;
    public static readonly LINK_TASK = 142;
    public static readonly LINK_TASK_LAST = 143;
    public static readonly LINK_ESCAPE = 144;
    public static readonly LINK_BACKSLASH = 145;
    public static readonly LINK_TICKS = 146;
    public static readonly LINK_IMAGE = 147;
    public static readonly LINK_HTML_A = 148;
    public static readonly LINK_LBRACK = 149;
    public static readonly LINK_RBRACK = 150;
    public static readonly LINK_LPAREN = 151;
    public static readonly LINK_RPAREN = 152;
    public static readonly LINK_ANGLE = 153;
    public static readonly LINK_GT = 154;
    public static readonly LINK_BANG = 155;
    public static readonly LINK_WS = 156;
    public static readonly LINK_TEXT = 157;
    public static readonly FB_NL = 158;
    public static readonly T_LBRACK = 159;
    public static readonly T_RBRACK = 160;
    public static readonly T_COLON = 161;
    public static readonly T_DASH = 162;
    public static readonly Q_STRAY = 163;
    public static readonly Q_CLOSE = 164;
    public static readonly S_DOT = 165;
    public static readonly RULE_document = 0;
    public static readonly RULE_frontmatter = 1;
    public static readonly RULE_fmUnclosed = 2;
    public static readonly RULE_fmLine = 3;
    public static readonly RULE_fmFilenameLine = 4;
    public static readonly RULE_fmUniqueNamesLine = 5;
    public static readonly RULE_fmCommentLine = 6;
    public static readonly RULE_fmKeyLine = 7;
    public static readonly RULE_fmValue = 8;
    public static readonly RULE_fmInlineComment = 9;
    public static readonly RULE_fmCommentItem = 10;
    public static readonly RULE_fmHintWord = 11;
    public static readonly RULE_fmBlankLine = 12;
    public static readonly RULE_fmOtherLine = 13;
    public static readonly RULE_body = 14;
    public static readonly RULE_bodyBlock = 15;
    public static readonly RULE_bodyHeading = 16;
    public static readonly RULE_bodyHeadingItem = 17;
    public static readonly RULE_bodyFence = 18;
    public static readonly RULE_bodyTableRow = 19;
    public static readonly RULE_bodyBreakLine = 20;
    public static readonly RULE_bodyListItem = 21;
    public static readonly RULE_bodyHtmlComment = 22;
    public static readonly RULE_bodyBlankLine = 23;
    public static readonly RULE_bodyTextLine = 24;
    public static readonly RULE_fmInlineCommentEntry = 25;
    public static readonly RULE_fmFilenameLineEntry = 26;
    public static readonly RULE_bodyHeadingTextEntry = 27;
    public static readonly RULE_tagCandidate = 28;
    public static readonly RULE_tagName = 29;
    public static readonly RULE_tagRuleMarker = 30;
    public static readonly RULE_tagBareBracket = 31;
    public static readonly RULE_tagShapedBracket = 32;
    public static readonly RULE_tagProseBracket = 33;
    public static readonly RULE_tagBracketItem = 34;
    public static readonly RULE_tagHintName = 35;
    public static readonly RULE_tagHintPiece = 36;
    public static readonly RULE_tagShapePiece = 37;
    public static readonly RULE_tagWord = 38;
    public static readonly RULE_tagFamilyEntry = 39;
    public static readonly RULE_tagFamily = 40;
    public static readonly RULE_tagFreeText = 41;
    public static readonly RULE_fmTagEntry = 42;
    public static readonly RULE_fmTagBody = 43;
    public static readonly RULE_fmPresenceTag = 44;
    public static readonly RULE_fmFormatTag = 45;
    public static readonly RULE_fmShape = 46;
    public static readonly RULE_fmCaseStyle = 47;
    public static readonly RULE_fmValueTag = 48;
    public static readonly RULE_fmCountTag = 49;
    public static readonly RULE_fmRangeTag = 50;
    public static readonly RULE_fmBound = 51;
    public static readonly RULE_fmSignedNumber = 52;
    public static readonly RULE_fmOrderTag = 53;
    public static readonly RULE_fmIoTag = 54;
    public static readonly RULE_fmFilenameTag = 55;
    public static readonly RULE_fmFrontmatterTag = 56;
    public static readonly RULE_fmConvention = 57;
    public static readonly RULE_fmUniqueNamesTag = 58;
    public static readonly RULE_fmNumberingTag = 59;
    public static readonly RULE_numberingLevel = 60;
    public static readonly RULE_numberingStart = 61;
    public static readonly RULE_tagNumberingWordEntry = 62;
    public static readonly RULE_bodyTagEntry = 63;
    public static readonly RULE_bodyTagBody = 64;
    public static readonly RULE_bodyPresenceTag = 65;
    public static readonly RULE_bodyContentTag = 66;
    public static readonly RULE_bodyCommentTagEntry = 67;
    public static readonly RULE_bodyCommentTag = 68;
    public static readonly RULE_bodyPatternTag = 69;
    public static readonly RULE_patternPiece = 70;
    public static readonly RULE_bodyRepeatTag = 71;
    public static readonly RULE_repeatCount = 72;
    public static readonly RULE_bodyOrderTag = 73;
    public static readonly RULE_bodyUniqueNamesTag = 74;
    public static readonly RULE_bodyTocTag = 75;
    public static readonly RULE_tocLevel = 76;
    public static readonly RULE_bodyNumberingTag = 77;
    public static readonly RULE_directiveScanEntry = 78;
    public static readonly RULE_directiveScanLine = 79;
    public static readonly RULE_directiveScanItem = 80;
    public static readonly RULE_directiveEntry = 81;
    public static readonly RULE_directive = 82;
    public static readonly RULE_directiveHead = 83;
    public static readonly RULE_directiveMisplaced = 84;
    public static readonly RULE_directiveVerb = 85;
    public static readonly RULE_directiveUnknown = 86;
    public static readonly RULE_directiveArgs = 87;
    public static readonly RULE_directiveSep = 88;
    public static readonly RULE_directiveItem = 89;
    public static readonly RULE_directiveReason = 90;
    public static readonly RULE_directiveProse = 91;
    public static readonly RULE_listLineEntry = 92;
    public static readonly RULE_listLine = 93;
    public static readonly RULE_listItemLine = 94;
    public static readonly RULE_listMarker = 95;
    public static readonly RULE_linkPiece = 96;
    public static readonly RULE_listTextLine = 97;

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
        "'nodot'", "'start'", "'skip'", "'conditional:'", "'constant:'", 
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
        "TOC", "NUMBERING", "COMPARE_NUMBERING", "REQUIRED", "OPTIONAL", 
        "TEMPLATE_ONLY", "ELEMENTS", "SNAKE_CASE", "KEBAB_CASE", "FILENAME", 
        "SEMVER", "DATE", "MIN", "MAX", "ASCENDING", "EXISTS", "NON_EMPTY", 
        "TABLE", "LIST", "MIN_LINES", "MAX_LINES", "SUBHEADINGS", "DISALLOW", 
        "NO_EXTRA", "SAME_LEVEL", "DESCENDING", "FIRST", "NUMBER_WORD", 
        "DEPTH", "FROM", "OMIT", "DECIMAL", "DOT_WORD", "NODOT", "START", 
        "SKIP_WORD", "CONDITIONAL_ARG", "CONSTANT_ARG", "SCHEME_ARG", "PATTERN_QUOTE", 
        "FREE_TEXT", "SCHEME_TEXT", "PAT_LBRACE2", "PAT_RBRACE2", "PAT_PLACEHOLDER", 
        "PAT_LBRACE", "PAT_RBRACE", "PAT_ESCAPE", "PAT_TEXT", "PAT_END", 
        "PAT_STRAY", "SCAN_OPEN", "SCAN_CLOSE", "SCAN_TICKS", "SCAN_TEXT", 
        "SCAN_CHAR", "DIR_KEYWORD", "DIR_DISABLE", "DIR_DISABLE_LINE", "DIR_DISABLE_NEXT_LINE", 
        "DIR_DISABLE_FILE", "DIR_BEGIN", "DIR_END", "DIR_REASON", "DIR_COMMA", 
        "DIR_WORD", "LIST_BLANK", "LIST_BREAK", "LIST_QUOTE", "LIST_COMMENT", 
        "LIST_INDENT", "LIST_BULLET", "LIST_ORDINAL", "LIST_SPACE", "LIST_TEXT", 
        "LINK_TASK", "LINK_TASK_LAST", "LINK_ESCAPE", "LINK_BACKSLASH", 
        "LINK_TICKS", "LINK_IMAGE", "LINK_HTML_A", "LINK_LBRACK", "LINK_RBRACK", 
        "LINK_LPAREN", "LINK_RPAREN", "LINK_ANGLE", "LINK_GT", "LINK_BANG", 
        "LINK_WS", "LINK_TEXT", "FB_NL", "T_LBRACK", "T_RBRACK", "T_COLON", 
        "T_DASH", "Q_STRAY", "Q_CLOSE", "S_DOT"
    ];
    public static readonly ruleNames = [
        "document", "frontmatter", "fmUnclosed", "fmLine", "fmFilenameLine", 
        "fmUniqueNamesLine", "fmCommentLine", "fmKeyLine", "fmValue", "fmInlineComment", 
        "fmCommentItem", "fmHintWord", "fmBlankLine", "fmOtherLine", "body", 
        "bodyBlock", "bodyHeading", "bodyHeadingItem", "bodyFence", "bodyTableRow", 
        "bodyBreakLine", "bodyListItem", "bodyHtmlComment", "bodyBlankLine", 
        "bodyTextLine", "fmInlineCommentEntry", "fmFilenameLineEntry", "bodyHeadingTextEntry", 
        "tagCandidate", "tagName", "tagRuleMarker", "tagBareBracket", "tagShapedBracket", 
        "tagProseBracket", "tagBracketItem", "tagHintName", "tagHintPiece", 
        "tagShapePiece", "tagWord", "tagFamilyEntry", "tagFamily", "tagFreeText", 
        "fmTagEntry", "fmTagBody", "fmPresenceTag", "fmFormatTag", "fmShape", 
        "fmCaseStyle", "fmValueTag", "fmCountTag", "fmRangeTag", "fmBound", 
        "fmSignedNumber", "fmOrderTag", "fmIoTag", "fmFilenameTag", "fmFrontmatterTag", 
        "fmConvention", "fmUniqueNamesTag", "fmNumberingTag", "numberingLevel", 
        "numberingStart", "tagNumberingWordEntry", "bodyTagEntry", "bodyTagBody", 
        "bodyPresenceTag", "bodyContentTag", "bodyCommentTagEntry", "bodyCommentTag", 
        "bodyPatternTag", "patternPiece", "bodyRepeatTag", "repeatCount", 
        "bodyOrderTag", "bodyUniqueNamesTag", "bodyTocTag", "tocLevel", 
        "bodyNumberingTag", "directiveScanEntry", "directiveScanLine", "directiveScanItem", 
        "directiveEntry", "directive", "directiveHead", "directiveMisplaced", 
        "directiveVerb", "directiveUnknown", "directiveArgs", "directiveSep", 
        "directiveItem", "directiveReason", "directiveProse", "listLineEntry", 
        "listLine", "listItemLine", "listMarker", "linkPiece", "listTextLine",
    ];

    public get grammarFileName(): string { return "MdTemplateParser.g4"; }
    public get literalNames(): (string | null)[] { return MdTemplateParser.literalNames; }
    public get symbolicNames(): (string | null)[] { return MdTemplateParser.symbolicNames; }
    public get ruleNames(): string[] { return MdTemplateParser.ruleNames; }
    public get serializedATN(): number[] { return MdTemplateParser._serializedATN; }

    protected createFailedPredicateException(predicate?: string, message?: string): antlr.FailedPredicateException {
        return new antlr.FailedPredicateException(this, predicate, message);
    }


        /** True when the next token does not start with `0`. */
        private startsWithNonZero(): boolean {
            return (this.tokenStream.LT(1)?.text ?? "0").charAt(0) !== "0";
        }

        /** True when the next token is exactly one digit from 1 to 6. */
        private isTocLevel(): boolean {
            return /^[1-6]$/.test(this.tokenStream.LT(1)?.text ?? "");
        }

        /** True when the next token is an integer from 0 to 99 without a leading zero. */
        private isNumberingStart(): boolean {
            return /^(0|[1-9][0-9]?)$/.test(this.tokenStream.LT(1)?.text ?? "");
        }

    public constructor(input: antlr.TokenStream) {
        super(input);
        this.interpreter = new antlr.ParserATNSimulator(this, MdTemplateParser._ATN, MdTemplateParser.decisionsToDFA, new antlr.PredictionContextCache());
    }
    public document(): DocumentContext {
        let localContext = new DocumentContext(this.context, this.state);
        this.enterRule(localContext, 0, MdTemplateParser.RULE_document);
        try {
            this.state = 206;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 0, this.context) ) {
            case 1:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 196;
                this.frontmatter();
                this.state = 197;
                this.body();
                this.state = 198;
                this.match(MdTemplateParser.EOF);
                }
                break;
            case 2:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 200;
                this.fmUnclosed();
                this.state = 201;
                this.match(MdTemplateParser.EOF);
                }
                break;
            case 3:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 203;
                this.body();
                this.state = 204;
                this.match(MdTemplateParser.EOF);
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public frontmatter(): FrontmatterContext {
        let localContext = new FrontmatterContext(this.context, this.state);
        this.enterRule(localContext, 2, MdTemplateParser.RULE_frontmatter);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 208;
            this.match(MdTemplateParser.FM_OPEN);
            this.state = 212;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 31) !== 0)) {
                {
                {
                this.state = 209;
                this.fmLine();
                }
                }
                this.state = 214;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 215;
            this.match(MdTemplateParser.FM_CLOSE);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmUnclosed(): FmUnclosedContext {
        let localContext = new FmUnclosedContext(this.context, this.state);
        this.enterRule(localContext, 4, MdTemplateParser.RULE_fmUnclosed);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 217;
            this.match(MdTemplateParser.FM_OPEN);
            this.state = 221;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 31) !== 0)) {
                {
                {
                this.state = 218;
                this.fmLine();
                }
                }
                this.state = 223;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmLine(): FmLineContext {
        let localContext = new FmLineContext(this.context, this.state);
        this.enterRule(localContext, 6, MdTemplateParser.RULE_fmLine);
        try {
            this.state = 230;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 3, this.context) ) {
            case 1:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 224;
                this.fmFilenameLine();
                }
                break;
            case 2:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 225;
                this.fmUniqueNamesLine();
                }
                break;
            case 3:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 226;
                this.fmCommentLine();
                }
                break;
            case 4:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 227;
                this.fmKeyLine();
                }
                break;
            case 5:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 228;
                this.fmBlankLine();
                }
                break;
            case 6:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 229;
                this.fmOtherLine();
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmFilenameLine(): FmFilenameLineContext {
        let localContext = new FmFilenameLineContext(this.context, this.state);
        this.enterRule(localContext, 8, MdTemplateParser.RULE_fmFilenameLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 232;
            this.match(MdTemplateParser.FM_LINE_HASH);
            this.state = 234;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 233;
                this.match(MdTemplateParser.WS);
                }
            }

            this.state = 236;
            this.tagCandidate();
            this.state = 238;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 237;
                this.match(MdTemplateParser.WS);
                }
            }

            this.state = 240;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmUniqueNamesLine(): FmUniqueNamesLineContext {
        let localContext = new FmUniqueNamesLineContext(this.context, this.state);
        this.enterRule(localContext, 10, MdTemplateParser.RULE_fmUniqueNamesLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 242;
            this.match(MdTemplateParser.FM_LINE_HASH);
            this.state = 244;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 243;
                this.match(MdTemplateParser.WS);
                }
            }

            this.state = 246;
            this.tagBareBracket();
            this.state = 248;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 247;
                this.match(MdTemplateParser.WS);
                }
            }

            this.state = 250;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmCommentLine(): FmCommentLineContext {
        let localContext = new FmCommentLineContext(this.context, this.state);
        this.enterRule(localContext, 12, MdTemplateParser.RULE_fmCommentLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 252;
            this.match(MdTemplateParser.FM_LINE_HASH);
            this.state = 256;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967292) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 63) !== 0)) {
                {
                {
                this.state = 253;
                this.fmCommentItem();
                }
                }
                this.state = 258;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 259;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmKeyLine(): FmKeyLineContext {
        let localContext = new FmKeyLineContext(this.context, this.state);
        this.enterRule(localContext, 14, MdTemplateParser.RULE_fmKeyLine);
        let _la: number;
        try {
            this.state = 270;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.FM_KEY_BARE:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 261;
                this.match(MdTemplateParser.FM_KEY_BARE);
                }
                break;
            case MdTemplateParser.FM_KEY:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 262;
                this.match(MdTemplateParser.FM_KEY);
                this.state = 264;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if ((((_la) & ~0x1F) === 0 && ((1 << _la) & 62914560) !== 0)) {
                    {
                    this.state = 263;
                    this.fmValue();
                    }
                }

                this.state = 267;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 26) {
                    {
                    this.state = 266;
                    this.fmInlineComment();
                    }
                }

                this.state = 269;
                this.match(MdTemplateParser.NL);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmValue(): FmValueContext {
        let localContext = new FmValueContext(this.context, this.state);
        this.enterRule(localContext, 16, MdTemplateParser.RULE_fmValue);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 273;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                {
                this.state = 272;
                _la = this.tokenStream.LA(1);
                if(!((((_la) & ~0x1F) === 0 && ((1 << _la) & 62914560) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                }
                this.state = 275;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 62914560) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmInlineComment(): FmInlineCommentContext {
        let localContext = new FmInlineCommentContext(this.context, this.state);
        this.enterRule(localContext, 18, MdTemplateParser.RULE_fmInlineComment);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 277;
            this.match(MdTemplateParser.FM_COMMENT_HASH);
            this.state = 281;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967292) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 63) !== 0)) {
                {
                {
                this.state = 278;
                this.fmCommentItem();
                }
                }
                this.state = 283;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmCommentItem(): FmCommentItemContext {
        let localContext = new FmCommentItemContext(this.context, this.state);
        this.enterRule(localContext, 20, MdTemplateParser.RULE_fmCommentItem);
        let _la: number;
        try {
            this.state = 291;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 14, this.context) ) {
            case 1:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 284;
                this.tagCandidate();
                }
                break;
            case 2:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 285;
                this.tagRuleMarker();
                }
                break;
            case 3:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 286;
                this.tagBareBracket();
                }
                break;
            case 4:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 287;
                this.tagShapedBracket();
                }
                break;
            case 5:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 288;
                this.tagProseBracket();
                }
                break;
            case 6:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 289;
                this.fmHintWord();
                }
                break;
            case 7:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 290;
                _la = this.tokenStream.LA(1);
                if(_la<=0 || _la === 1) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmHintWord(): FmHintWordContext {
        let localContext = new FmHintWordContext(this.context, this.state);
        this.enterRule(localContext, 22, MdTemplateParser.RULE_fmHintWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 293;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & 125) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmBlankLine(): FmBlankLineContext {
        let localContext = new FmBlankLineContext(this.context, this.state);
        this.enterRule(localContext, 24, MdTemplateParser.RULE_fmBlankLine);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 295;
            this.match(MdTemplateParser.FM_BLANK);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmOtherLine(): FmOtherLineContext {
        let localContext = new FmOtherLineContext(this.context, this.state);
        this.enterRule(localContext, 26, MdTemplateParser.RULE_fmOtherLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 297;
            this.match(MdTemplateParser.FM_LINE_START);
            this.state = 299;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 37) {
                {
                this.state = 298;
                this.match(MdTemplateParser.FM_TEXT_REST);
                }
            }

            this.state = 301;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public body(): BodyContext {
        let localContext = new BodyContext(this.context, this.state);
        this.enterRule(localContext, 28, MdTemplateParser.RULE_body);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 306;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 538908672) !== 0)) {
                {
                {
                this.state = 303;
                this.bodyBlock();
                }
                }
                this.state = 308;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyBlock(): BodyBlockContext {
        let localContext = new BodyBlockContext(this.context, this.state);
        this.enterRule(localContext, 30, MdTemplateParser.RULE_bodyBlock);
        try {
            this.state = 317;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.H_OPEN:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 309;
                this.bodyHeading();
                }
                break;
            case MdTemplateParser.FENCE_OPEN:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 310;
                this.bodyFence();
                }
                break;
            case MdTemplateParser.BODY_TABLE_ROW:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 311;
                this.bodyTableRow();
                }
                break;
            case MdTemplateParser.BODY_BREAK:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 312;
                this.bodyBreakLine();
                }
                break;
            case MdTemplateParser.BODY_LIST_ITEM:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 313;
                this.bodyListItem();
                }
                break;
            case MdTemplateParser.BODY_HTML_COMMENT:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 314;
                this.bodyHtmlComment();
                }
                break;
            case MdTemplateParser.BODY_BLANK:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 315;
                this.bodyBlankLine();
                }
                break;
            case MdTemplateParser.BODY_TEXT_START:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 316;
                this.bodyTextLine();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyHeading(): BodyHeadingContext {
        let localContext = new BodyHeadingContext(this.context, this.state);
        this.enterRule(localContext, 32, MdTemplateParser.RULE_bodyHeading);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 319;
            this.match(MdTemplateParser.H_OPEN);
            this.state = 323;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967292) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 63) !== 0)) {
                {
                {
                this.state = 320;
                this.bodyHeadingItem();
                }
                }
                this.state = 325;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 326;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyHeadingItem(): BodyHeadingItemContext {
        let localContext = new BodyHeadingItemContext(this.context, this.state);
        this.enterRule(localContext, 34, MdTemplateParser.RULE_bodyHeadingItem);
        let _la: number;
        try {
            this.state = 334;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 19, this.context) ) {
            case 1:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 328;
                this.tagCandidate();
                }
                break;
            case 2:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 329;
                this.tagRuleMarker();
                }
                break;
            case 3:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 330;
                this.tagBareBracket();
                }
                break;
            case 4:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 331;
                this.tagShapedBracket();
                }
                break;
            case 5:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 332;
                this.tagProseBracket();
                }
                break;
            case 6:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 333;
                _la = this.tokenStream.LA(1);
                if(_la<=0 || _la === 1) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyFence(): BodyFenceContext {
        let localContext = new BodyFenceContext(this.context, this.state);
        this.enterRule(localContext, 36, MdTemplateParser.RULE_bodyFence);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 336;
            this.match(MdTemplateParser.FENCE_OPEN);
            this.state = 340;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 13 || _la === 14) {
                {
                {
                this.state = 337;
                _la = this.tokenStream.LA(1);
                if(!(_la === 13 || _la === 14)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                }
                this.state = 342;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 344;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 15) {
                {
                this.state = 343;
                this.match(MdTemplateParser.FENCE_CLOSE);
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyTableRow(): BodyTableRowContext {
        let localContext = new BodyTableRowContext(this.context, this.state);
        this.enterRule(localContext, 38, MdTemplateParser.RULE_bodyTableRow);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 346;
            this.match(MdTemplateParser.BODY_TABLE_ROW);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyBreakLine(): BodyBreakLineContext {
        let localContext = new BodyBreakLineContext(this.context, this.state);
        this.enterRule(localContext, 40, MdTemplateParser.RULE_bodyBreakLine);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 348;
            this.match(MdTemplateParser.BODY_BREAK);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyListItem(): BodyListItemContext {
        let localContext = new BodyListItemContext(this.context, this.state);
        this.enterRule(localContext, 42, MdTemplateParser.RULE_bodyListItem);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 350;
            this.match(MdTemplateParser.BODY_LIST_ITEM);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyHtmlComment(): BodyHtmlCommentContext {
        let localContext = new BodyHtmlCommentContext(this.context, this.state);
        this.enterRule(localContext, 44, MdTemplateParser.RULE_bodyHtmlComment);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 352;
            this.match(MdTemplateParser.BODY_HTML_COMMENT);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyBlankLine(): BodyBlankLineContext {
        let localContext = new BodyBlankLineContext(this.context, this.state);
        this.enterRule(localContext, 46, MdTemplateParser.RULE_bodyBlankLine);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 354;
            this.match(MdTemplateParser.BODY_BLANK);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyTextLine(): BodyTextLineContext {
        let localContext = new BodyTextLineContext(this.context, this.state);
        this.enterRule(localContext, 48, MdTemplateParser.RULE_bodyTextLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 356;
            this.match(MdTemplateParser.BODY_TEXT_START);
            this.state = 358;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 21) {
                {
                this.state = 357;
                this.match(MdTemplateParser.BODY_TEXT_REST);
                }
            }

            this.state = 360;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmInlineCommentEntry(): FmInlineCommentEntryContext {
        let localContext = new FmInlineCommentEntryContext(this.context, this.state);
        this.enterRule(localContext, 50, MdTemplateParser.RULE_fmInlineCommentEntry);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 365;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967292) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 63) !== 0)) {
                {
                {
                this.state = 362;
                this.fmCommentItem();
                }
                }
                this.state = 367;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 368;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmFilenameLineEntry(): FmFilenameLineEntryContext {
        let localContext = new FmFilenameLineEntryContext(this.context, this.state);
        this.enterRule(localContext, 52, MdTemplateParser.RULE_fmFilenameLineEntry);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 370;
            this.fmFilenameLine();
            this.state = 371;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyHeadingTextEntry(): BodyHeadingTextEntryContext {
        let localContext = new BodyHeadingTextEntryContext(this.context, this.state);
        this.enterRule(localContext, 54, MdTemplateParser.RULE_bodyHeadingTextEntry);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 376;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967292) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 63) !== 0)) {
                {
                {
                this.state = 373;
                this.bodyHeadingItem();
                }
                }
                this.state = 378;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 379;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagCandidate(): TagCandidateContext {
        let localContext = new TagCandidateContext(this.context, this.state);
        this.enterRule(localContext, 56, MdTemplateParser.RULE_tagCandidate);
        let _la: number;
        try {
            let alternative: number;
            this.state = 431;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 32, this.context) ) {
            case 1:
                localContext = new TagShapedCandidateContext(localContext);
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 381;
                this.match(MdTemplateParser.LBRACK);
                this.state = 382;
                this.tagName();
                this.state = 383;
                this.match(MdTemplateParser.COLON);
                this.state = 387;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1584) !== 0) || ((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & 191) !== 0)) {
                    {
                    {
                    this.state = 384;
                    this.tagShapePiece();
                    }
                    }
                    this.state = 389;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 390;
                this.match(MdTemplateParser.RBRACK);
                }
                break;
            case 2:
                localContext = new TagClosedCandidateContext(localContext);
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 392;
                this.match(MdTemplateParser.LBRACK);
                this.state = 393;
                this.tagName();
                this.state = 394;
                this.match(MdTemplateParser.COLON);
                this.state = 398;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967284) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 63) !== 0)) {
                    {
                    {
                    this.state = 395;
                    this.tagBracketItem();
                    }
                    }
                    this.state = 400;
                    this.errorHandler.sync(this);
                    _la = this.tokenStream.LA(1);
                }
                this.state = 401;
                this.match(MdTemplateParser.RBRACK);
                }
                break;
            case 3:
                localContext = new TagUnclosedCandidateContext(localContext);
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 403;
                this.match(MdTemplateParser.LBRACK);
                this.state = 404;
                this.tagName();
                this.state = 405;
                this.match(MdTemplateParser.COLON);
                this.state = 409;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 27, this.context);
                while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                    if (alternative === 1) {
                        {
                        {
                        this.state = 406;
                        this.tagBracketItem();
                        }
                        }
                    }
                    this.state = 411;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 27, this.context);
                }
                }
                break;
            case 4:
                localContext = new TagPatternCandidateContext(localContext);
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 412;
                this.match(MdTemplateParser.PATTERN_OPEN);
                this.state = 416;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 28, this.context);
                while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                    if (alternative === 1) {
                        {
                        {
                        this.state = 413;
                        this.match(MdTemplateParser.QUOTED);
                        }
                        }
                    }
                    this.state = 418;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 28, this.context);
                }
                this.state = 429;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 31, this.context) ) {
                case 1:
                    {
                    this.state = 419;
                    this.match(MdTemplateParser.QUOTED_END);
                    this.state = 423;
                    this.errorHandler.sync(this);
                    alternative = this.interpreter.adaptivePredict(this.tokenStream, 29, this.context);
                    while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                        if (alternative === 1) {
                            {
                            {
                            this.state = 420;
                            this.tagBracketItem();
                            }
                            }
                        }
                        this.state = 425;
                        this.errorHandler.sync(this);
                        alternative = this.interpreter.adaptivePredict(this.tokenStream, 29, this.context);
                    }
                    this.state = 427;
                    this.errorHandler.sync(this);
                    switch (this.interpreter.adaptivePredict(this.tokenStream, 30, this.context) ) {
                    case 1:
                        {
                        this.state = 426;
                        this.match(MdTemplateParser.RBRACK);
                        }
                        break;
                    }
                    }
                    break;
                }
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagName(): TagNameContext {
        let localContext = new TagNameContext(this.context, this.state);
        this.enterRule(localContext, 58, MdTemplateParser.RULE_tagName);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 433;
            this.tagWord();
            this.state = 438;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 5) {
                {
                {
                this.state = 434;
                this.match(MdTemplateParser.DASH);
                this.state = 435;
                this.tagWord();
                }
                }
                this.state = 440;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagRuleMarker(): TagRuleMarkerContext {
        let localContext = new TagRuleMarkerContext(this.context, this.state);
        this.enterRule(localContext, 60, MdTemplateParser.RULE_tagRuleMarker);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 441;
            this.match(MdTemplateParser.LBRACK);
            this.state = 442;
            this.match(MdTemplateParser.RULE);
            this.state = 443;
            this.match(MdTemplateParser.RBRACK);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagBareBracket(): TagBareBracketContext {
        let localContext = new TagBareBracketContext(this.context, this.state);
        this.enterRule(localContext, 62, MdTemplateParser.RULE_tagBareBracket);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 445;
            this.match(MdTemplateParser.LBRACK);
            this.state = 446;
            this.tagHintName();
            this.state = 447;
            this.match(MdTemplateParser.RBRACK);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagShapedBracket(): TagShapedBracketContext {
        let localContext = new TagShapedBracketContext(this.context, this.state);
        this.enterRule(localContext, 64, MdTemplateParser.RULE_tagShapedBracket);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 449;
            this.match(MdTemplateParser.LBRACK);
            this.state = 451;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                {
                this.state = 450;
                this.tagShapePiece();
                }
                }
                this.state = 453;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1584) !== 0) || ((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & 191) !== 0));
            this.state = 455;
            this.match(MdTemplateParser.RBRACK);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagProseBracket(): TagProseBracketContext {
        let localContext = new TagProseBracketContext(this.context, this.state);
        this.enterRule(localContext, 66, MdTemplateParser.RULE_tagProseBracket);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 457;
            this.match(MdTemplateParser.LBRACK);
            this.state = 461;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 4294967284) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & 4294967295) !== 0) || ((((_la - 64)) & ~0x1F) === 0 && ((1 << (_la - 64)) & 4294967295) !== 0) || ((((_la - 96)) & ~0x1F) === 0 && ((1 << (_la - 96)) & 4294967295) !== 0) || ((((_la - 128)) & ~0x1F) === 0 && ((1 << (_la - 128)) & 4294967295) !== 0) || ((((_la - 160)) & ~0x1F) === 0 && ((1 << (_la - 160)) & 63) !== 0)) {
                {
                {
                this.state = 458;
                this.tagBracketItem();
                }
                }
                this.state = 463;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 464;
            this.match(MdTemplateParser.RBRACK);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagBracketItem(): TagBracketItemContext {
        let localContext = new TagBracketItemContext(this.context, this.state);
        this.enterRule(localContext, 68, MdTemplateParser.RULE_tagBracketItem);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 466;
            _la = this.tokenStream.LA(1);
            if(_la<=0 || _la === 1 || _la === 3) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagHintName(): TagHintNameContext {
        let localContext = new TagHintNameContext(this.context, this.state);
        this.enterRule(localContext, 70, MdTemplateParser.RULE_tagHintName);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 469;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                {
                this.state = 468;
                this.tagHintPiece();
                }
                }
                this.state = 471;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while ((((_la) & ~0x1F) === 0 && ((1 << _la) & 1568) !== 0) || ((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & 447) !== 0));
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagHintPiece(): TagHintPieceContext {
        let localContext = new TagHintPieceContext(this.context, this.state);
        this.enterRule(localContext, 72, MdTemplateParser.RULE_tagHintPiece);
        try {
            this.state = 476;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.NUMBER:
            case MdTemplateParser.ALNUM:
            case MdTemplateParser.DATE_PLACEHOLDER:
            case MdTemplateParser.RULE:
            case MdTemplateParser.ISO:
            case MdTemplateParser.URL:
            case MdTemplateParser.LIEN:
            case MdTemplateParser.PATH:
            case MdTemplateParser.WORD:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 473;
                this.tagWord();
                }
                break;
            case MdTemplateParser.UWORD:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 474;
                this.match(MdTemplateParser.UWORD);
                }
                break;
            case MdTemplateParser.DASH:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 475;
                this.match(MdTemplateParser.DASH);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagShapePiece(): TagShapePieceContext {
        let localContext = new TagShapePieceContext(this.context, this.state);
        this.enterRule(localContext, 74, MdTemplateParser.RULE_tagShapePiece);
        try {
            this.state = 481;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.NUMBER:
            case MdTemplateParser.ALNUM:
            case MdTemplateParser.DATE_PLACEHOLDER:
            case MdTemplateParser.RULE:
            case MdTemplateParser.ISO:
            case MdTemplateParser.URL:
            case MdTemplateParser.LIEN:
            case MdTemplateParser.PATH:
            case MdTemplateParser.WORD:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 478;
                this.tagWord();
                }
                break;
            case MdTemplateParser.DASH:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 479;
                this.match(MdTemplateParser.DASH);
                }
                break;
            case MdTemplateParser.COLON:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 480;
                this.match(MdTemplateParser.COLON);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagWord(): TagWordContext {
        let localContext = new TagWordContext(this.context, this.state);
        this.enterRule(localContext, 76, MdTemplateParser.RULE_tagWord);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 483;
            _la = this.tokenStream.LA(1);
            if(!(_la === 9 || _la === 10 || ((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & 191) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagFamilyEntry(): TagFamilyEntryContext {
        let localContext = new TagFamilyEntryContext(this.context, this.state);
        this.enterRule(localContext, 78, MdTemplateParser.RULE_tagFamilyEntry);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 485;
            this.match(MdTemplateParser.LBRACK);
            this.state = 486;
            this.tagFamily();
            this.state = 487;
            this.match(MdTemplateParser.COLON);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagFamily(): TagFamilyContext {
        let localContext = new TagFamilyContext(this.context, this.state);
        this.enterRule(localContext, 80, MdTemplateParser.RULE_tagFamily);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 489;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 53)) & ~0x1F) === 0 && ((1 << (_la - 53)) & 65533) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagFreeText(): TagFreeTextContext {
        let localContext = new TagFreeTextContext(this.context, this.state);
        this.enterRule(localContext, 82, MdTemplateParser.RULE_tagFreeText);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 492;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 107) {
                {
                this.state = 491;
                this.match(MdTemplateParser.FREE_TEXT);
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmTagEntry(): FmTagEntryContext {
        let localContext = new FmTagEntryContext(this.context, this.state);
        this.enterRule(localContext, 84, MdTemplateParser.RULE_fmTagEntry);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 494;
            this.match(MdTemplateParser.LBRACK);
            this.state = 495;
            this.fmTagBody();
            this.state = 496;
            this.match(MdTemplateParser.RBRACK);
            this.state = 497;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmTagBody(): FmTagBodyContext {
        let localContext = new FmTagBodyContext(this.context, this.state);
        this.enterRule(localContext, 86, MdTemplateParser.RULE_fmTagBody);
        try {
            this.state = 510;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.PRESENCE:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 499;
                this.fmPresenceTag();
                }
                break;
            case MdTemplateParser.FORMAT:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 500;
                this.fmFormatTag();
                }
                break;
            case MdTemplateParser.VALUE:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 501;
                this.fmValueTag();
                }
                break;
            case MdTemplateParser.COUNT:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 502;
                this.fmCountTag();
                }
                break;
            case MdTemplateParser.RANGE:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 503;
                this.fmRangeTag();
                }
                break;
            case MdTemplateParser.ORDER:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 504;
                this.fmOrderTag();
                }
                break;
            case MdTemplateParser.IO:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 505;
                this.fmIoTag();
                }
                break;
            case MdTemplateParser.FILENAME_CS:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 506;
                this.fmFilenameTag();
                }
                break;
            case MdTemplateParser.UNIQUE_HEADINGS_NAMES:
                this.enterOuterAlt(localContext, 9);
                {
                this.state = 507;
                this.fmUniqueNamesTag();
                }
                break;
            case MdTemplateParser.FRONTMATTER:
                this.enterOuterAlt(localContext, 10);
                {
                this.state = 508;
                this.fmFrontmatterTag();
                }
                break;
            case MdTemplateParser.NUMBERING:
                this.enterOuterAlt(localContext, 11);
                {
                this.state = 509;
                this.fmNumberingTag();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmPresenceTag(): FmPresenceTagContext {
        let localContext = new FmPresenceTagContext(this.context, this.state);
        this.enterRule(localContext, 88, MdTemplateParser.RULE_fmPresenceTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 512;
            this.match(MdTemplateParser.PRESENCE);
            this.state = 513;
            this.match(MdTemplateParser.COLON);
            this.state = 518;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.REQUIRED:
                {
                this.state = 514;
                this.match(MdTemplateParser.REQUIRED);
                }
                break;
            case MdTemplateParser.OPTIONAL:
                {
                this.state = 515;
                this.match(MdTemplateParser.OPTIONAL);
                }
                break;
            case MdTemplateParser.CONDITIONAL_ARG:
                {
                this.state = 516;
                this.match(MdTemplateParser.CONDITIONAL_ARG);
                this.state = 517;
                this.tagFreeText();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmFormatTag(): FmFormatTagContext {
        let localContext = new FmFormatTagContext(this.context, this.state);
        this.enterRule(localContext, 90, MdTemplateParser.RULE_fmFormatTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 520;
            this.match(MdTemplateParser.FORMAT);
            this.state = 521;
            this.match(MdTemplateParser.COLON);
            this.state = 534;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 42, this.context) ) {
            case 1:
                {
                this.state = 522;
                this.match(MdTemplateParser.CONSTANT_ARG);
                this.state = 523;
                this.tagFreeText();
                }
                break;
            case 2:
                {
                this.state = 524;
                this.fmCaseStyle();
                }
                break;
            case 3:
                {
                this.state = 525;
                this.match(MdTemplateParser.ELEMENTS);
                this.state = 526;
                this.match(MdTemplateParser.COLON);
                this.state = 527;
                this.fmCaseStyle();
                }
                break;
            case 4:
                {
                this.state = 528;
                this.fmShape();
                }
                break;
            case 5:
                {
                this.state = 529;
                this.match(MdTemplateParser.ELEMENTS);
                this.state = 530;
                this.match(MdTemplateParser.COLON);
                this.state = 531;
                this.fmShape();
                }
                break;
            case 6:
                {
                this.state = 532;
                this.match(MdTemplateParser.SCHEME_ARG);
                this.state = 533;
                this.match(MdTemplateParser.SCHEME_TEXT);
                }
                break;
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmShape(): FmShapeContext {
        let localContext = new FmShapeContext(this.context, this.state);
        this.enterRule(localContext, 92, MdTemplateParser.RULE_fmShape);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 536;
            _la = this.tokenStream.LA(1);
            if(!(_la === 77 || _la === 78)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmCaseStyle(): FmCaseStyleContext {
        let localContext = new FmCaseStyleContext(this.context, this.state);
        this.enterRule(localContext, 94, MdTemplateParser.RULE_fmCaseStyle);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 538;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 100663299) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmValueTag(): FmValueTagContext {
        let localContext = new FmValueTagContext(this.context, this.state);
        this.enterRule(localContext, 96, MdTemplateParser.RULE_fmValueTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 540;
            this.match(MdTemplateParser.VALUE);
            this.state = 541;
            this.match(MdTemplateParser.COLON);
            this.state = 542;
            _la = this.tokenStream.LA(1);
            if(!(_la === 53 || _la === 76)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmCountTag(): FmCountTagContext {
        let localContext = new FmCountTagContext(this.context, this.state);
        this.enterRule(localContext, 98, MdTemplateParser.RULE_fmCountTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 544;
            this.match(MdTemplateParser.COUNT);
            this.state = 545;
            this.match(MdTemplateParser.COLON);
            this.state = 546;
            this.fmBound();
            this.state = 547;
            this.match(MdTemplateParser.COLON);
            this.state = 548;
            this.match(MdTemplateParser.NUMBER);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmRangeTag(): FmRangeTagContext {
        let localContext = new FmRangeTagContext(this.context, this.state);
        this.enterRule(localContext, 100, MdTemplateParser.RULE_fmRangeTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 550;
            this.match(MdTemplateParser.RANGE);
            this.state = 551;
            this.match(MdTemplateParser.COLON);
            this.state = 552;
            this.fmBound();
            this.state = 553;
            this.match(MdTemplateParser.COLON);
            this.state = 554;
            this.fmSignedNumber();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmBound(): FmBoundContext {
        let localContext = new FmBoundContext(this.context, this.state);
        this.enterRule(localContext, 102, MdTemplateParser.RULE_fmBound);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 556;
            _la = this.tokenStream.LA(1);
            if(!(_la === 79 || _la === 80)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmSignedNumber(): FmSignedNumberContext {
        let localContext = new FmSignedNumberContext(this.context, this.state);
        this.enterRule(localContext, 104, MdTemplateParser.RULE_fmSignedNumber);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 559;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 5) {
                {
                this.state = 558;
                this.match(MdTemplateParser.DASH);
                }
            }

            this.state = 561;
            this.match(MdTemplateParser.NUMBER);
            this.state = 564;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 6) {
                {
                this.state = 562;
                this.match(MdTemplateParser.DOT);
                this.state = 563;
                this.match(MdTemplateParser.NUMBER);
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmOrderTag(): FmOrderTagContext {
        let localContext = new FmOrderTagContext(this.context, this.state);
        this.enterRule(localContext, 106, MdTemplateParser.RULE_fmOrderTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 566;
            this.match(MdTemplateParser.ORDER);
            this.state = 567;
            this.match(MdTemplateParser.COLON);
            this.state = 568;
            this.match(MdTemplateParser.ASCENDING);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmIoTag(): FmIoTagContext {
        let localContext = new FmIoTagContext(this.context, this.state);
        this.enterRule(localContext, 108, MdTemplateParser.RULE_fmIoTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 570;
            this.match(MdTemplateParser.IO);
            this.state = 571;
            this.match(MdTemplateParser.COLON);
            this.state = 572;
            this.match(MdTemplateParser.EXISTS);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmFilenameTag(): FmFilenameTagContext {
        let localContext = new FmFilenameTagContext(this.context, this.state);
        this.enterRule(localContext, 110, MdTemplateParser.RULE_fmFilenameTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 574;
            this.match(MdTemplateParser.FILENAME_CS);
            this.state = 575;
            this.match(MdTemplateParser.COLON);
            this.state = 576;
            this.match(MdTemplateParser.CASE_CS);
            this.state = 577;
            this.match(MdTemplateParser.COLON);
            this.state = 578;
            this.fmConvention();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmFrontmatterTag(): FmFrontmatterTagContext {
        let localContext = new FmFrontmatterTagContext(this.context, this.state);
        this.enterRule(localContext, 112, MdTemplateParser.RULE_fmFrontmatterTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 580;
            this.match(MdTemplateParser.FRONTMATTER);
            this.state = 581;
            this.match(MdTemplateParser.COLON);
            this.state = 582;
            this.match(MdTemplateParser.OPTIONAL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmConvention(): FmConventionContext {
        let localContext = new FmConventionContext(this.context, this.state);
        this.enterRule(localContext, 114, MdTemplateParser.RULE_fmConvention);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 584;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & 15) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmUniqueNamesTag(): FmUniqueNamesTagContext {
        let localContext = new FmUniqueNamesTagContext(this.context, this.state);
        this.enterRule(localContext, 116, MdTemplateParser.RULE_fmUniqueNamesTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 586;
            this.match(MdTemplateParser.UNIQUE_HEADINGS_NAMES);
            this.state = 589;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 587;
                this.match(MdTemplateParser.COLON);
                this.state = 588;
                this.match(MdTemplateParser.COMPARE_NUMBERING);
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public fmNumberingTag(): FmNumberingTagContext {
        let localContext = new FmNumberingTagContext(this.context, this.state);
        this.enterRule(localContext, 118, MdTemplateParser.RULE_fmNumberingTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 591;
            this.match(MdTemplateParser.NUMBERING);
            this.state = 592;
            this.match(MdTemplateParser.COLON);
            this.state = 593;
            this.match(MdTemplateParser.DECIMAL);
            this.state = 596;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 46, this.context) ) {
            case 1:
                {
                this.state = 594;
                this.match(MdTemplateParser.COLON);
                this.state = 595;
                _la = this.tokenStream.LA(1);
                if(!(_la === 99 || _la === 100)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                break;
            }
            this.state = 602;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 47, this.context) ) {
            case 1:
                {
                this.state = 598;
                this.match(MdTemplateParser.COLON);
                this.state = 599;
                this.match(MdTemplateParser.FROM);
                this.state = 600;
                this.match(MdTemplateParser.COLON);
                this.state = 601;
                this.numberingLevel();
                }
                break;
            }
            this.state = 608;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 604;
                this.match(MdTemplateParser.COLON);
                this.state = 605;
                this.match(MdTemplateParser.START);
                this.state = 606;
                this.match(MdTemplateParser.COLON);
                this.state = 607;
                this.numberingStart();
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public numberingLevel(): NumberingLevelContext {
        let localContext = new NumberingLevelContext(this.context, this.state);
        this.enterRule(localContext, 120, MdTemplateParser.RULE_numberingLevel);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 610;
            if (!(this.isTocLevel())) {
                throw this.createFailedPredicateException("this.isTocLevel()");
            }
            this.state = 611;
            this.match(MdTemplateParser.NUMBER);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public numberingStart(): NumberingStartContext {
        let localContext = new NumberingStartContext(this.context, this.state);
        this.enterRule(localContext, 122, MdTemplateParser.RULE_numberingStart);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 613;
            if (!(this.isNumberingStart())) {
                throw this.createFailedPredicateException("this.isNumberingStart()");
            }
            this.state = 614;
            this.match(MdTemplateParser.NUMBER);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tagNumberingWordEntry(): TagNumberingWordEntryContext {
        let localContext = new TagNumberingWordEntryContext(this.context, this.state);
        this.enterRule(localContext, 124, MdTemplateParser.RULE_tagNumberingWordEntry);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 616;
            this.match(MdTemplateParser.LBRACK);
            this.state = 617;
            this.match(MdTemplateParser.NUMBERING);
            this.state = 618;
            this.match(MdTemplateParser.RBRACK);
            this.state = 619;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyTagEntry(): BodyTagEntryContext {
        let localContext = new BodyTagEntryContext(this.context, this.state);
        this.enterRule(localContext, 126, MdTemplateParser.RULE_bodyTagEntry);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 621;
            this.match(MdTemplateParser.LBRACK);
            this.state = 622;
            this.bodyTagBody();
            this.state = 623;
            this.match(MdTemplateParser.RBRACK);
            this.state = 624;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyTagBody(): BodyTagBodyContext {
        let localContext = new BodyTagBodyContext(this.context, this.state);
        this.enterRule(localContext, 128, MdTemplateParser.RULE_bodyTagBody);
        try {
            this.state = 634;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.PRESENCE:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 626;
                this.bodyPresenceTag();
                }
                break;
            case MdTemplateParser.CONTENT:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 627;
                this.bodyContentTag();
                }
                break;
            case MdTemplateParser.PATTERN:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 628;
                this.bodyPatternTag();
                }
                break;
            case MdTemplateParser.REPEAT_RULES:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 629;
                this.bodyRepeatTag();
                }
                break;
            case MdTemplateParser.ORDER:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 630;
                this.bodyOrderTag();
                }
                break;
            case MdTemplateParser.UNIQUE_HEADINGS_NAMES:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 631;
                this.bodyUniqueNamesTag();
                }
                break;
            case MdTemplateParser.TOC:
                this.enterOuterAlt(localContext, 7);
                {
                this.state = 632;
                this.bodyTocTag();
                }
                break;
            case MdTemplateParser.NUMBERING:
                this.enterOuterAlt(localContext, 8);
                {
                this.state = 633;
                this.bodyNumberingTag();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyPresenceTag(): BodyPresenceTagContext {
        let localContext = new BodyPresenceTagContext(this.context, this.state);
        this.enterRule(localContext, 130, MdTemplateParser.RULE_bodyPresenceTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 636;
            this.match(MdTemplateParser.PRESENCE);
            this.state = 637;
            this.match(MdTemplateParser.COLON);
            this.state = 643;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.REQUIRED:
                {
                this.state = 638;
                this.match(MdTemplateParser.REQUIRED);
                }
                break;
            case MdTemplateParser.OPTIONAL:
                {
                this.state = 639;
                this.match(MdTemplateParser.OPTIONAL);
                }
                break;
            case MdTemplateParser.TEMPLATE_ONLY:
                {
                this.state = 640;
                this.match(MdTemplateParser.TEMPLATE_ONLY);
                }
                break;
            case MdTemplateParser.CONDITIONAL_ARG:
                {
                this.state = 641;
                this.match(MdTemplateParser.CONDITIONAL_ARG);
                this.state = 642;
                this.tagFreeText();
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyContentTag(): BodyContentTagContext {
        let localContext = new BodyContentTagContext(this.context, this.state);
        this.enterRule(localContext, 132, MdTemplateParser.RULE_bodyContentTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 645;
            this.match(MdTemplateParser.CONTENT);
            this.state = 646;
            this.match(MdTemplateParser.COLON);
            this.state = 660;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 51, this.context) ) {
            case 1:
                {
                this.state = 647;
                this.match(MdTemplateParser.NON_EMPTY);
                }
                break;
            case 2:
                {
                this.state = 648;
                this.match(MdTemplateParser.MIN_LINES);
                this.state = 649;
                this.match(MdTemplateParser.COLON);
                this.state = 650;
                this.match(MdTemplateParser.NUMBER);
                }
                break;
            case 3:
                {
                this.state = 651;
                this.match(MdTemplateParser.MAX_LINES);
                this.state = 652;
                this.match(MdTemplateParser.COLON);
                this.state = 653;
                this.match(MdTemplateParser.NUMBER);
                }
                break;
            case 4:
                {
                this.state = 654;
                this.match(MdTemplateParser.SUBHEADINGS);
                this.state = 655;
                this.match(MdTemplateParser.COLON);
                this.state = 656;
                this.match(MdTemplateParser.DISALLOW);
                }
                break;
            case 5:
                {
                this.state = 657;
                this.match(MdTemplateParser.SUBHEADINGS);
                this.state = 658;
                this.match(MdTemplateParser.COLON);
                this.state = 659;
                this.match(MdTemplateParser.NO_EXTRA);
                }
                break;
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyCommentTagEntry(): BodyCommentTagEntryContext {
        let localContext = new BodyCommentTagEntryContext(this.context, this.state);
        this.enterRule(localContext, 134, MdTemplateParser.RULE_bodyCommentTagEntry);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 662;
            this.match(MdTemplateParser.LBRACK);
            this.state = 663;
            this.bodyCommentTag();
            this.state = 664;
            this.match(MdTemplateParser.RBRACK);
            this.state = 665;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyCommentTag(): BodyCommentTagContext {
        let localContext = new BodyCommentTagContext(this.context, this.state);
        this.enterRule(localContext, 136, MdTemplateParser.RULE_bodyCommentTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 667;
            this.match(MdTemplateParser.CONTENT);
            this.state = 668;
            this.match(MdTemplateParser.COLON);
            this.state = 669;
            _la = this.tokenStream.LA(1);
            if(!(_la === 84 || _la === 85)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyPatternTag(): BodyPatternTagContext {
        let localContext = new BodyPatternTagContext(this.context, this.state);
        this.enterRule(localContext, 138, MdTemplateParser.RULE_bodyPatternTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 671;
            this.match(MdTemplateParser.PATTERN);
            this.state = 672;
            this.match(MdTemplateParser.COLON);
            this.state = 673;
            this.match(MdTemplateParser.PATTERN_QUOTE);
            this.state = 677;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 109)) & ~0x1F) === 0 && ((1 << (_la - 109)) & 127) !== 0)) {
                {
                {
                this.state = 674;
                this.patternPiece();
                }
                }
                this.state = 679;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 680;
            this.match(MdTemplateParser.PAT_END);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public patternPiece(): PatternPieceContext {
        let localContext = new PatternPieceContext(this.context, this.state);
        this.enterRule(localContext, 140, MdTemplateParser.RULE_patternPiece);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 682;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 109)) & ~0x1F) === 0 && ((1 << (_la - 109)) & 127) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyRepeatTag(): BodyRepeatTagContext {
        let localContext = new BodyRepeatTagContext(this.context, this.state);
        this.enterRule(localContext, 142, MdTemplateParser.RULE_bodyRepeatTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 684;
            this.match(MdTemplateParser.REPEAT_RULES);
            this.state = 685;
            this.match(MdTemplateParser.COLON);
            this.state = 686;
            this.match(MdTemplateParser.SAME_LEVEL);
            this.state = 692;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 687;
                this.match(MdTemplateParser.COLON);
                this.state = 688;
                this.fmBound();
                this.state = 689;
                this.match(MdTemplateParser.COLON);
                this.state = 690;
                this.repeatCount();
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public repeatCount(): RepeatCountContext {
        let localContext = new RepeatCountContext(this.context, this.state);
        this.enterRule(localContext, 144, MdTemplateParser.RULE_repeatCount);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 694;
            if (!(this.startsWithNonZero())) {
                throw this.createFailedPredicateException("this.startsWithNonZero()");
            }
            this.state = 695;
            this.match(MdTemplateParser.NUMBER);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyOrderTag(): BodyOrderTagContext {
        let localContext = new BodyOrderTagContext(this.context, this.state);
        this.enterRule(localContext, 146, MdTemplateParser.RULE_bodyOrderTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 697;
            this.match(MdTemplateParser.ORDER);
            this.state = 698;
            this.match(MdTemplateParser.COLON);
            this.state = 703;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 93) {
                {
                this.state = 699;
                this.match(MdTemplateParser.FIRST);
                this.state = 700;
                this.match(MdTemplateParser.COLON);
                this.state = 701;
                _la = this.tokenStream.LA(1);
                if(!(((((_la - 77)) & ~0x1F) === 0 && ((1 << (_la - 77)) & 131075) !== 0))) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 702;
                this.match(MdTemplateParser.COLON);
                }
            }

            this.state = 705;
            _la = this.tokenStream.LA(1);
            if(!(_la === 81 || _la === 92)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyUniqueNamesTag(): BodyUniqueNamesTagContext {
        let localContext = new BodyUniqueNamesTagContext(this.context, this.state);
        this.enterRule(localContext, 148, MdTemplateParser.RULE_bodyUniqueNamesTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 707;
            this.match(MdTemplateParser.UNIQUE_HEADINGS_NAMES);
            this.state = 710;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 4) {
                {
                this.state = 708;
                this.match(MdTemplateParser.COLON);
                this.state = 709;
                this.match(MdTemplateParser.COMPARE_NUMBERING);
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyTocTag(): BodyTocTagContext {
        let localContext = new BodyTocTagContext(this.context, this.state);
        this.enterRule(localContext, 150, MdTemplateParser.RULE_bodyTocTag);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 712;
            this.match(MdTemplateParser.TOC);
            this.state = 719;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 56, this.context) ) {
            case 1:
                {
                this.state = 713;
                this.match(MdTemplateParser.COLON);
                this.state = 714;
                _la = this.tokenStream.LA(1);
                if(!(_la === 95 || _la === 96)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                this.state = 715;
                this.match(MdTemplateParser.COLON);
                this.state = 716;
                this.tocLevel();
                }
                break;
            case 2:
                {
                this.state = 717;
                this.match(MdTemplateParser.COLON);
                this.state = 718;
                this.match(MdTemplateParser.OMIT);
                }
                break;
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public tocLevel(): TocLevelContext {
        let localContext = new TocLevelContext(this.context, this.state);
        this.enterRule(localContext, 152, MdTemplateParser.RULE_tocLevel);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 721;
            if (!(this.isTocLevel())) {
                throw this.createFailedPredicateException("this.isTocLevel()");
            }
            this.state = 722;
            this.match(MdTemplateParser.NUMBER);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public bodyNumberingTag(): BodyNumberingTagContext {
        let localContext = new BodyNumberingTagContext(this.context, this.state);
        this.enterRule(localContext, 154, MdTemplateParser.RULE_bodyNumberingTag);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 724;
            this.match(MdTemplateParser.NUMBERING);
            this.state = 725;
            this.match(MdTemplateParser.COLON);
            this.state = 726;
            this.match(MdTemplateParser.SKIP_WORD);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveScanEntry(): DirectiveScanEntryContext {
        let localContext = new DirectiveScanEntryContext(this.context, this.state);
        this.enterRule(localContext, 156, MdTemplateParser.RULE_directiveScanEntry);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 731;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 1 || ((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 31) !== 0)) {
                {
                {
                this.state = 728;
                this.directiveScanLine();
                }
                }
                this.state = 733;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 734;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveScanLine(): DirectiveScanLineContext {
        let localContext = new DirectiveScanLineContext(this.context, this.state);
        this.enterRule(localContext, 158, MdTemplateParser.RULE_directiveScanLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 739;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 31) !== 0)) {
                {
                {
                this.state = 736;
                this.directiveScanItem();
                }
                }
                this.state = 741;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 742;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveScanItem(): DirectiveScanItemContext {
        let localContext = new DirectiveScanItemContext(this.context, this.state);
        this.enterRule(localContext, 160, MdTemplateParser.RULE_directiveScanItem);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 744;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 118)) & ~0x1F) === 0 && ((1 << (_la - 118)) & 31) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveEntry(): DirectiveEntryContext {
        let localContext = new DirectiveEntryContext(this.context, this.state);
        this.enterRule(localContext, 162, MdTemplateParser.RULE_directiveEntry);
        let _la: number;
        try {
            this.state = 755;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 60, this.context) ) {
            case 1:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 747;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
                if (_la === 7) {
                    {
                    this.state = 746;
                    this.match(MdTemplateParser.WS);
                    }
                }

                this.state = 749;
                this.directive();
                this.state = 750;
                this.match(MdTemplateParser.EOF);
                }
                break;
            case 2:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 752;
                this.directiveProse();
                this.state = 753;
                this.match(MdTemplateParser.EOF);
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directive(): DirectiveContext {
        let localContext = new DirectiveContext(this.context, this.state);
        this.enterRule(localContext, 164, MdTemplateParser.RULE_directive);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 757;
            this.match(MdTemplateParser.DIR_KEYWORD);
            this.state = 763;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7) {
                {
                this.state = 758;
                this.match(MdTemplateParser.WS);
                this.state = 760;
                this.errorHandler.sync(this);
                switch (this.interpreter.adaptivePredict(this.tokenStream, 61, this.context) ) {
                case 1:
                    {
                    this.state = 759;
                    this.directiveHead();
                    }
                    break;
                }
                this.state = 762;
                this.directiveArgs();
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveHead(): DirectiveHeadContext {
        let localContext = new DirectiveHeadContext(this.context, this.state);
        this.enterRule(localContext, 166, MdTemplateParser.RULE_directiveHead);
        try {
            this.state = 770;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 63, this.context) ) {
            case 1:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 765;
                this.directiveVerb();
                }
                break;
            case 2:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 766;
                this.directiveUnknown();
                }
                break;
            case 3:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 767;
                this.directiveSep();
                this.state = 768;
                this.directiveMisplaced();
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveMisplaced(): DirectiveMisplacedContext {
        let localContext = new DirectiveMisplacedContext(this.context, this.state);
        this.enterRule(localContext, 168, MdTemplateParser.RULE_directiveMisplaced);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 772;
            this.directiveItem();
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveVerb(): DirectiveVerbContext {
        let localContext = new DirectiveVerbContext(this.context, this.state);
        this.enterRule(localContext, 170, MdTemplateParser.RULE_directiveVerb);
        try {
            this.state = 784;
            this.errorHandler.sync(this);
            switch (this.tokenStream.LA(1)) {
            case MdTemplateParser.DIR_DISABLE:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 774;
                this.match(MdTemplateParser.DIR_DISABLE);
                }
                break;
            case MdTemplateParser.DIR_DISABLE_LINE:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 775;
                this.match(MdTemplateParser.DIR_DISABLE_LINE);
                }
                break;
            case MdTemplateParser.DIR_DISABLE_NEXT_LINE:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 776;
                this.match(MdTemplateParser.DIR_DISABLE_NEXT_LINE);
                }
                break;
            case MdTemplateParser.DIR_DISABLE_FILE:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 777;
                this.match(MdTemplateParser.DIR_DISABLE_FILE);
                }
                break;
            case MdTemplateParser.DIR_BEGIN:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 778;
                this.match(MdTemplateParser.DIR_BEGIN);
                this.state = 779;
                this.match(MdTemplateParser.WS);
                this.state = 780;
                this.match(MdTemplateParser.DIR_DISABLE);
                }
                break;
            case MdTemplateParser.DIR_END:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 781;
                this.match(MdTemplateParser.DIR_END);
                this.state = 782;
                this.match(MdTemplateParser.WS);
                this.state = 783;
                this.match(MdTemplateParser.DIR_DISABLE);
                }
                break;
            default:
                throw new antlr.NoViableAltException(this);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveUnknown(): DirectiveUnknownContext {
        let localContext = new DirectiveUnknownContext(this.context, this.state);
        this.enterRule(localContext, 172, MdTemplateParser.RULE_directiveUnknown);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 786;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 123)) & ~0x1F) === 0 && ((1 << (_la - 123)) & 609) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveArgs(): DirectiveArgsContext {
        let localContext = new DirectiveArgsContext(this.context, this.state);
        this.enterRule(localContext, 174, MdTemplateParser.RULE_directiveArgs);
        let _la: number;
        try {
            let alternative: number;
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 793;
            this.errorHandler.sync(this);
            alternative = this.interpreter.adaptivePredict(this.tokenStream, 65, this.context);
            while (alternative !== 2 && alternative !== antlr.ATN.INVALID_ALT_NUMBER) {
                if (alternative === 1) {
                    {
                    {
                    this.state = 788;
                    this.directiveSep();
                    this.state = 789;
                    this.directiveItem();
                    }
                    }
                }
                this.state = 795;
                this.errorHandler.sync(this);
                alternative = this.interpreter.adaptivePredict(this.tokenStream, 65, this.context);
            }
            this.state = 797;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 7 || _la === 131) {
                {
                this.state = 796;
                this.directiveSep();
                }
            }

            this.state = 800;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 130) {
                {
                this.state = 799;
                this.directiveReason();
                }
            }

            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveSep(): DirectiveSepContext {
        let localContext = new DirectiveSepContext(this.context, this.state);
        this.enterRule(localContext, 176, MdTemplateParser.RULE_directiveSep);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 803;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            do {
                {
                {
                this.state = 802;
                _la = this.tokenStream.LA(1);
                if(!(_la === 7 || _la === 131)) {
                this.errorHandler.recoverInline(this);
                }
                else {
                    this.errorHandler.reportMatch(this);
                    this.consume();
                }
                }
                }
                this.state = 805;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            } while (_la === 7 || _la === 131);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveItem(): DirectiveItemContext {
        let localContext = new DirectiveItemContext(this.context, this.state);
        this.enterRule(localContext, 178, MdTemplateParser.RULE_directiveItem);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 807;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 123)) & ~0x1F) === 0 && ((1 << (_la - 123)) & 639) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveReason(): DirectiveReasonContext {
        let localContext = new DirectiveReasonContext(this.context, this.state);
        this.enterRule(localContext, 180, MdTemplateParser.RULE_directiveReason);
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 809;
            this.match(MdTemplateParser.DIR_REASON);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public directiveProse(): DirectiveProseContext {
        let localContext = new DirectiveProseContext(this.context, this.state);
        this.enterRule(localContext, 182, MdTemplateParser.RULE_directiveProse);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 817;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 7 || ((((_la - 123)) & ~0x1F) === 0 && ((1 << (_la - 123)) & 1023) !== 0)) {
                {
                this.state = 815;
                this.errorHandler.sync(this);
                switch (this.tokenStream.LA(1)) {
                case MdTemplateParser.WS:
                    {
                    this.state = 811;
                    this.match(MdTemplateParser.WS);
                    }
                    break;
                case MdTemplateParser.DIR_COMMA:
                    {
                    this.state = 812;
                    this.match(MdTemplateParser.DIR_COMMA);
                    }
                    break;
                case MdTemplateParser.DIR_REASON:
                    {
                    this.state = 813;
                    this.match(MdTemplateParser.DIR_REASON);
                    }
                    break;
                case MdTemplateParser.DIR_KEYWORD:
                case MdTemplateParser.DIR_DISABLE:
                case MdTemplateParser.DIR_DISABLE_LINE:
                case MdTemplateParser.DIR_DISABLE_NEXT_LINE:
                case MdTemplateParser.DIR_DISABLE_FILE:
                case MdTemplateParser.DIR_BEGIN:
                case MdTemplateParser.DIR_END:
                case MdTemplateParser.DIR_WORD:
                    {
                    this.state = 814;
                    this.directiveItem();
                    }
                    break;
                default:
                    throw new antlr.NoViableAltException(this);
                }
                }
                this.state = 819;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public listLineEntry(): ListLineEntryContext {
        let localContext = new ListLineEntryContext(this.context, this.state);
        this.enterRule(localContext, 184, MdTemplateParser.RULE_listLineEntry);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 823;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 1 || ((((_la - 133)) & ~0x1F) === 0 && ((1 << (_la - 133)) & 383) !== 0)) {
                {
                {
                this.state = 820;
                this.listLine();
                }
                }
                this.state = 825;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 826;
            this.match(MdTemplateParser.EOF);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public listLine(): ListLineContext {
        let localContext = new ListLineContext(this.context, this.state);
        this.enterRule(localContext, 186, MdTemplateParser.RULE_listLine);
        try {
            this.state = 834;
            this.errorHandler.sync(this);
            switch (this.interpreter.adaptivePredict(this.tokenStream, 72, this.context) ) {
            case 1:
                this.enterOuterAlt(localContext, 1);
                {
                this.state = 828;
                this.match(MdTemplateParser.LIST_BLANK);
                }
                break;
            case 2:
                this.enterOuterAlt(localContext, 2);
                {
                this.state = 829;
                this.match(MdTemplateParser.LIST_BREAK);
                }
                break;
            case 3:
                this.enterOuterAlt(localContext, 3);
                {
                this.state = 830;
                this.match(MdTemplateParser.LIST_QUOTE);
                }
                break;
            case 4:
                this.enterOuterAlt(localContext, 4);
                {
                this.state = 831;
                this.match(MdTemplateParser.LIST_COMMENT);
                }
                break;
            case 5:
                this.enterOuterAlt(localContext, 5);
                {
                this.state = 832;
                this.listItemLine();
                }
                break;
            case 6:
                this.enterOuterAlt(localContext, 6);
                {
                this.state = 833;
                this.listTextLine();
                }
                break;
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public listItemLine(): ListItemLineContext {
        let localContext = new ListItemLineContext(this.context, this.state);
        this.enterRule(localContext, 188, MdTemplateParser.RULE_listItemLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 837;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 137) {
                {
                this.state = 836;
                this.match(MdTemplateParser.LIST_INDENT);
                }
            }

            this.state = 839;
            this.listMarker();
            this.state = 840;
            this.match(MdTemplateParser.LIST_SPACE);
            this.state = 844;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (((((_la - 142)) & ~0x1F) === 0 && ((1 << (_la - 142)) & 65533) !== 0)) {
                {
                {
                this.state = 841;
                this.linkPiece();
                }
                }
                this.state = 846;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 847;
            _la = this.tokenStream.LA(1);
            if(!(_la === 1 || _la === 143)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public listMarker(): ListMarkerContext {
        let localContext = new ListMarkerContext(this.context, this.state);
        this.enterRule(localContext, 190, MdTemplateParser.RULE_listMarker);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 849;
            _la = this.tokenStream.LA(1);
            if(!(_la === 138 || _la === 139)) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public linkPiece(): LinkPieceContext {
        let localContext = new LinkPieceContext(this.context, this.state);
        this.enterRule(localContext, 192, MdTemplateParser.RULE_linkPiece);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 851;
            _la = this.tokenStream.LA(1);
            if(!(((((_la - 142)) & ~0x1F) === 0 && ((1 << (_la - 142)) & 65533) !== 0))) {
            this.errorHandler.recoverInline(this);
            }
            else {
                this.errorHandler.reportMatch(this);
                this.consume();
            }
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }
    public listTextLine(): ListTextLineContext {
        let localContext = new ListTextLineContext(this.context, this.state);
        this.enterRule(localContext, 194, MdTemplateParser.RULE_listTextLine);
        let _la: number;
        try {
            this.enterOuterAlt(localContext, 1);
            {
            this.state = 854;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 137) {
                {
                this.state = 853;
                this.match(MdTemplateParser.LIST_INDENT);
                }
            }

            this.state = 857;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            if (_la === 138 || _la === 139) {
                {
                this.state = 856;
                this.listMarker();
                }
            }

            this.state = 862;
            this.errorHandler.sync(this);
            _la = this.tokenStream.LA(1);
            while (_la === 141) {
                {
                {
                this.state = 859;
                this.match(MdTemplateParser.LIST_TEXT);
                }
                }
                this.state = 864;
                this.errorHandler.sync(this);
                _la = this.tokenStream.LA(1);
            }
            this.state = 865;
            this.match(MdTemplateParser.NL);
            }
        }
        catch (re) {
            if (re instanceof antlr.RecognitionException) {
                this.errorHandler.reportError(this, re);
                this.errorHandler.recover(this, re);
            } else {
                throw re;
            }
        }
        finally {
            this.exitRule();
        }
        return localContext;
    }

    public override sempred(localContext: antlr.ParserRuleContext | null, ruleIndex: number, predIndex: number): boolean {
        switch (ruleIndex) {
        case 60:
            return this.numberingLevel_sempred(localContext as NumberingLevelContext, predIndex);
        case 61:
            return this.numberingStart_sempred(localContext as NumberingStartContext, predIndex);
        case 72:
            return this.repeatCount_sempred(localContext as RepeatCountContext, predIndex);
        case 76:
            return this.tocLevel_sempred(localContext as TocLevelContext, predIndex);
        }
        return true;
    }
    private numberingLevel_sempred(localContext: NumberingLevelContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 0:
            return this.isTocLevel();
        }
        return true;
    }
    private numberingStart_sempred(localContext: NumberingStartContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 1:
            return this.isNumberingStart();
        }
        return true;
    }
    private repeatCount_sempred(localContext: RepeatCountContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 2:
            return this.startsWithNonZero();
        }
        return true;
    }
    private tocLevel_sempred(localContext: TocLevelContext | null, predIndex: number): boolean {
        switch (predIndex) {
        case 3:
            return this.isTocLevel();
        }
        return true;
    }

    public static readonly _serializedATN: number[] = [
        4,1,165,868,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
        7,6,2,7,7,7,2,8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,
        13,2,14,7,14,2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,
        20,7,20,2,21,7,21,2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,
        26,2,27,7,27,2,28,7,28,2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,
        33,7,33,2,34,7,34,2,35,7,35,2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,
        39,2,40,7,40,2,41,7,41,2,42,7,42,2,43,7,43,2,44,7,44,2,45,7,45,2,
        46,7,46,2,47,7,47,2,48,7,48,2,49,7,49,2,50,7,50,2,51,7,51,2,52,7,
        52,2,53,7,53,2,54,7,54,2,55,7,55,2,56,7,56,2,57,7,57,2,58,7,58,2,
        59,7,59,2,60,7,60,2,61,7,61,2,62,7,62,2,63,7,63,2,64,7,64,2,65,7,
        65,2,66,7,66,2,67,7,67,2,68,7,68,2,69,7,69,2,70,7,70,2,71,7,71,2,
        72,7,72,2,73,7,73,2,74,7,74,2,75,7,75,2,76,7,76,2,77,7,77,2,78,7,
        78,2,79,7,79,2,80,7,80,2,81,7,81,2,82,7,82,2,83,7,83,2,84,7,84,2,
        85,7,85,2,86,7,86,2,87,7,87,2,88,7,88,2,89,7,89,2,90,7,90,2,91,7,
        91,2,92,7,92,2,93,7,93,2,94,7,94,2,95,7,95,2,96,7,96,2,97,7,97,1,
        0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,3,0,207,8,0,1,1,1,1,5,1,211,
        8,1,10,1,12,1,214,9,1,1,1,1,1,1,2,1,2,5,2,220,8,2,10,2,12,2,223,
        9,2,1,3,1,3,1,3,1,3,1,3,1,3,3,3,231,8,3,1,4,1,4,3,4,235,8,4,1,4,
        1,4,3,4,239,8,4,1,4,1,4,1,5,1,5,3,5,245,8,5,1,5,1,5,3,5,249,8,5,
        1,5,1,5,1,6,1,6,5,6,255,8,6,10,6,12,6,258,9,6,1,6,1,6,1,7,1,7,1,
        7,3,7,265,8,7,1,7,3,7,268,8,7,1,7,3,7,271,8,7,1,8,4,8,274,8,8,11,
        8,12,8,275,1,9,1,9,5,9,280,8,9,10,9,12,9,283,9,9,1,10,1,10,1,10,
        1,10,1,10,1,10,1,10,3,10,292,8,10,1,11,1,11,1,12,1,12,1,13,1,13,
        3,13,300,8,13,1,13,1,13,1,14,5,14,305,8,14,10,14,12,14,308,9,14,
        1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,3,15,318,8,15,1,16,1,16,
        5,16,322,8,16,10,16,12,16,325,9,16,1,16,1,16,1,17,1,17,1,17,1,17,
        1,17,1,17,3,17,335,8,17,1,18,1,18,5,18,339,8,18,10,18,12,18,342,
        9,18,1,18,3,18,345,8,18,1,19,1,19,1,20,1,20,1,21,1,21,1,22,1,22,
        1,23,1,23,1,24,1,24,3,24,359,8,24,1,24,1,24,1,25,5,25,364,8,25,10,
        25,12,25,367,9,25,1,25,1,25,1,26,1,26,1,26,1,27,5,27,375,8,27,10,
        27,12,27,378,9,27,1,27,1,27,1,28,1,28,1,28,1,28,5,28,386,8,28,10,
        28,12,28,389,9,28,1,28,1,28,1,28,1,28,1,28,1,28,5,28,397,8,28,10,
        28,12,28,400,9,28,1,28,1,28,1,28,1,28,1,28,1,28,5,28,408,8,28,10,
        28,12,28,411,9,28,1,28,1,28,5,28,415,8,28,10,28,12,28,418,9,28,1,
        28,1,28,5,28,422,8,28,10,28,12,28,425,9,28,1,28,3,28,428,8,28,3,
        28,430,8,28,3,28,432,8,28,1,29,1,29,1,29,5,29,437,8,29,10,29,12,
        29,440,9,29,1,30,1,30,1,30,1,30,1,31,1,31,1,31,1,31,1,32,1,32,4,
        32,452,8,32,11,32,12,32,453,1,32,1,32,1,33,1,33,5,33,460,8,33,10,
        33,12,33,463,9,33,1,33,1,33,1,34,1,34,1,35,4,35,470,8,35,11,35,12,
        35,471,1,36,1,36,1,36,3,36,477,8,36,1,37,1,37,1,37,3,37,482,8,37,
        1,38,1,38,1,39,1,39,1,39,1,39,1,40,1,40,1,41,3,41,493,8,41,1,42,
        1,42,1,42,1,42,1,42,1,43,1,43,1,43,1,43,1,43,1,43,1,43,1,43,1,43,
        1,43,1,43,3,43,511,8,43,1,44,1,44,1,44,1,44,1,44,1,44,3,44,519,8,
        44,1,45,1,45,1,45,1,45,1,45,1,45,1,45,1,45,1,45,1,45,1,45,1,45,1,
        45,1,45,3,45,535,8,45,1,46,1,46,1,47,1,47,1,48,1,48,1,48,1,48,1,
        49,1,49,1,49,1,49,1,49,1,49,1,50,1,50,1,50,1,50,1,50,1,50,1,51,1,
        51,1,52,3,52,560,8,52,1,52,1,52,1,52,3,52,565,8,52,1,53,1,53,1,53,
        1,53,1,54,1,54,1,54,1,54,1,55,1,55,1,55,1,55,1,55,1,55,1,56,1,56,
        1,56,1,56,1,57,1,57,1,58,1,58,1,58,3,58,590,8,58,1,59,1,59,1,59,
        1,59,1,59,3,59,597,8,59,1,59,1,59,1,59,1,59,3,59,603,8,59,1,59,1,
        59,1,59,1,59,3,59,609,8,59,1,60,1,60,1,60,1,61,1,61,1,61,1,62,1,
        62,1,62,1,62,1,62,1,63,1,63,1,63,1,63,1,63,1,64,1,64,1,64,1,64,1,
        64,1,64,1,64,1,64,3,64,635,8,64,1,65,1,65,1,65,1,65,1,65,1,65,1,
        65,3,65,644,8,65,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,66,1,
        66,1,66,1,66,1,66,1,66,1,66,3,66,661,8,66,1,67,1,67,1,67,1,67,1,
        67,1,68,1,68,1,68,1,68,1,69,1,69,1,69,1,69,5,69,676,8,69,10,69,12,
        69,679,9,69,1,69,1,69,1,70,1,70,1,71,1,71,1,71,1,71,1,71,1,71,1,
        71,1,71,3,71,693,8,71,1,72,1,72,1,72,1,73,1,73,1,73,1,73,1,73,1,
        73,3,73,704,8,73,1,73,1,73,1,74,1,74,1,74,3,74,711,8,74,1,75,1,75,
        1,75,1,75,1,75,1,75,1,75,3,75,720,8,75,1,76,1,76,1,76,1,77,1,77,
        1,77,1,77,1,78,5,78,730,8,78,10,78,12,78,733,9,78,1,78,1,78,1,79,
        5,79,738,8,79,10,79,12,79,741,9,79,1,79,1,79,1,80,1,80,1,81,3,81,
        748,8,81,1,81,1,81,1,81,1,81,1,81,1,81,3,81,756,8,81,1,82,1,82,1,
        82,3,82,761,8,82,1,82,3,82,764,8,82,1,83,1,83,1,83,1,83,1,83,3,83,
        771,8,83,1,84,1,84,1,85,1,85,1,85,1,85,1,85,1,85,1,85,1,85,1,85,
        1,85,3,85,785,8,85,1,86,1,86,1,87,1,87,1,87,5,87,792,8,87,10,87,
        12,87,795,9,87,1,87,3,87,798,8,87,1,87,3,87,801,8,87,1,88,4,88,804,
        8,88,11,88,12,88,805,1,89,1,89,1,90,1,90,1,91,1,91,1,91,1,91,5,91,
        816,8,91,10,91,12,91,819,9,91,1,92,5,92,822,8,92,10,92,12,92,825,
        9,92,1,92,1,92,1,93,1,93,1,93,1,93,1,93,1,93,3,93,835,8,93,1,94,
        3,94,838,8,94,1,94,1,94,1,94,5,94,843,8,94,10,94,12,94,846,9,94,
        1,94,1,94,1,95,1,95,1,96,1,96,1,97,3,97,855,8,97,1,97,3,97,858,8,
        97,1,97,5,97,861,8,97,10,97,12,97,864,9,97,1,97,1,97,1,97,0,0,98,
        0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,
        46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,82,84,86,88,
        90,92,94,96,98,100,102,104,106,108,110,112,114,116,118,120,122,124,
        126,128,130,132,134,136,138,140,142,144,146,148,150,152,154,156,
        158,160,162,164,166,168,170,172,174,176,178,180,182,184,186,188,
        190,192,194,0,25,1,0,22,25,1,0,1,1,2,0,40,40,42,46,1,0,13,14,2,0,
        1,1,3,3,3,0,9,10,40,45,47,47,2,0,53,53,55,68,1,0,77,78,2,0,49,50,
        74,75,2,0,53,53,76,76,1,0,79,80,1,0,49,52,1,0,99,100,1,0,84,85,1,
        0,109,115,2,0,77,78,94,94,2,0,81,81,92,92,1,0,95,96,1,0,118,122,
        3,0,123,123,128,129,132,132,2,0,7,7,131,131,2,0,123,129,132,132,
        2,0,1,1,143,143,1,0,138,139,2,0,142,142,144,157,908,0,206,1,0,0,
        0,2,208,1,0,0,0,4,217,1,0,0,0,6,230,1,0,0,0,8,232,1,0,0,0,10,242,
        1,0,0,0,12,252,1,0,0,0,14,270,1,0,0,0,16,273,1,0,0,0,18,277,1,0,
        0,0,20,291,1,0,0,0,22,293,1,0,0,0,24,295,1,0,0,0,26,297,1,0,0,0,
        28,306,1,0,0,0,30,317,1,0,0,0,32,319,1,0,0,0,34,334,1,0,0,0,36,336,
        1,0,0,0,38,346,1,0,0,0,40,348,1,0,0,0,42,350,1,0,0,0,44,352,1,0,
        0,0,46,354,1,0,0,0,48,356,1,0,0,0,50,365,1,0,0,0,52,370,1,0,0,0,
        54,376,1,0,0,0,56,431,1,0,0,0,58,433,1,0,0,0,60,441,1,0,0,0,62,445,
        1,0,0,0,64,449,1,0,0,0,66,457,1,0,0,0,68,466,1,0,0,0,70,469,1,0,
        0,0,72,476,1,0,0,0,74,481,1,0,0,0,76,483,1,0,0,0,78,485,1,0,0,0,
        80,489,1,0,0,0,82,492,1,0,0,0,84,494,1,0,0,0,86,510,1,0,0,0,88,512,
        1,0,0,0,90,520,1,0,0,0,92,536,1,0,0,0,94,538,1,0,0,0,96,540,1,0,
        0,0,98,544,1,0,0,0,100,550,1,0,0,0,102,556,1,0,0,0,104,559,1,0,0,
        0,106,566,1,0,0,0,108,570,1,0,0,0,110,574,1,0,0,0,112,580,1,0,0,
        0,114,584,1,0,0,0,116,586,1,0,0,0,118,591,1,0,0,0,120,610,1,0,0,
        0,122,613,1,0,0,0,124,616,1,0,0,0,126,621,1,0,0,0,128,634,1,0,0,
        0,130,636,1,0,0,0,132,645,1,0,0,0,134,662,1,0,0,0,136,667,1,0,0,
        0,138,671,1,0,0,0,140,682,1,0,0,0,142,684,1,0,0,0,144,694,1,0,0,
        0,146,697,1,0,0,0,148,707,1,0,0,0,150,712,1,0,0,0,152,721,1,0,0,
        0,154,724,1,0,0,0,156,731,1,0,0,0,158,739,1,0,0,0,160,744,1,0,0,
        0,162,755,1,0,0,0,164,757,1,0,0,0,166,770,1,0,0,0,168,772,1,0,0,
        0,170,784,1,0,0,0,172,786,1,0,0,0,174,793,1,0,0,0,176,803,1,0,0,
        0,178,807,1,0,0,0,180,809,1,0,0,0,182,817,1,0,0,0,184,823,1,0,0,
        0,186,834,1,0,0,0,188,837,1,0,0,0,190,849,1,0,0,0,192,851,1,0,0,
        0,194,854,1,0,0,0,196,197,3,2,1,0,197,198,3,28,14,0,198,199,5,0,
        0,1,199,207,1,0,0,0,200,201,3,4,2,0,201,202,5,0,0,1,202,207,1,0,
        0,0,203,204,3,28,14,0,204,205,5,0,0,1,205,207,1,0,0,0,206,196,1,
        0,0,0,206,200,1,0,0,0,206,203,1,0,0,0,207,1,1,0,0,0,208,212,5,30,
        0,0,209,211,3,6,3,0,210,209,1,0,0,0,211,214,1,0,0,0,212,210,1,0,
        0,0,212,213,1,0,0,0,213,215,1,0,0,0,214,212,1,0,0,0,215,216,5,31,
        0,0,216,3,1,0,0,0,217,221,5,30,0,0,218,220,3,6,3,0,219,218,1,0,0,
        0,220,223,1,0,0,0,221,219,1,0,0,0,221,222,1,0,0,0,222,5,1,0,0,0,
        223,221,1,0,0,0,224,231,3,8,4,0,225,231,3,10,5,0,226,231,3,12,6,
        0,227,231,3,14,7,0,228,231,3,24,12,0,229,231,3,26,13,0,230,224,1,
        0,0,0,230,225,1,0,0,0,230,226,1,0,0,0,230,227,1,0,0,0,230,228,1,
        0,0,0,230,229,1,0,0,0,231,7,1,0,0,0,232,234,5,33,0,0,233,235,5,7,
        0,0,234,233,1,0,0,0,234,235,1,0,0,0,235,236,1,0,0,0,236,238,3,56,
        28,0,237,239,5,7,0,0,238,237,1,0,0,0,238,239,1,0,0,0,239,240,1,0,
        0,0,240,241,5,1,0,0,241,9,1,0,0,0,242,244,5,33,0,0,243,245,5,7,0,
        0,244,243,1,0,0,0,244,245,1,0,0,0,245,246,1,0,0,0,246,248,3,62,31,
        0,247,249,5,7,0,0,248,247,1,0,0,0,248,249,1,0,0,0,249,250,1,0,0,
        0,250,251,5,1,0,0,251,11,1,0,0,0,252,256,5,33,0,0,253,255,3,20,10,
        0,254,253,1,0,0,0,255,258,1,0,0,0,256,254,1,0,0,0,256,257,1,0,0,
        0,257,259,1,0,0,0,258,256,1,0,0,0,259,260,5,1,0,0,260,13,1,0,0,0,
        261,271,5,35,0,0,262,264,5,34,0,0,263,265,3,16,8,0,264,263,1,0,0,
        0,264,265,1,0,0,0,265,267,1,0,0,0,266,268,3,18,9,0,267,266,1,0,0,
        0,267,268,1,0,0,0,268,269,1,0,0,0,269,271,5,1,0,0,270,261,1,0,0,
        0,270,262,1,0,0,0,271,15,1,0,0,0,272,274,7,0,0,0,273,272,1,0,0,0,
        274,275,1,0,0,0,275,273,1,0,0,0,275,276,1,0,0,0,276,17,1,0,0,0,277,
        281,5,26,0,0,278,280,3,20,10,0,279,278,1,0,0,0,280,283,1,0,0,0,281,
        279,1,0,0,0,281,282,1,0,0,0,282,19,1,0,0,0,283,281,1,0,0,0,284,292,
        3,56,28,0,285,292,3,60,30,0,286,292,3,62,31,0,287,292,3,64,32,0,
        288,292,3,66,33,0,289,292,3,22,11,0,290,292,8,1,0,0,291,284,1,0,
        0,0,291,285,1,0,0,0,291,286,1,0,0,0,291,287,1,0,0,0,291,288,1,0,
        0,0,291,289,1,0,0,0,291,290,1,0,0,0,292,21,1,0,0,0,293,294,7,2,0,
        0,294,23,1,0,0,0,295,296,5,32,0,0,296,25,1,0,0,0,297,299,5,36,0,
        0,298,300,5,37,0,0,299,298,1,0,0,0,299,300,1,0,0,0,300,301,1,0,0,
        0,301,302,5,1,0,0,302,27,1,0,0,0,303,305,3,30,15,0,304,303,1,0,0,
        0,305,308,1,0,0,0,306,304,1,0,0,0,306,307,1,0,0,0,307,29,1,0,0,0,
        308,306,1,0,0,0,309,318,3,32,16,0,310,318,3,36,18,0,311,318,3,38,
        19,0,312,318,3,40,20,0,313,318,3,42,21,0,314,318,3,44,22,0,315,318,
        3,46,23,0,316,318,3,48,24,0,317,309,1,0,0,0,317,310,1,0,0,0,317,
        311,1,0,0,0,317,312,1,0,0,0,317,313,1,0,0,0,317,314,1,0,0,0,317,
        315,1,0,0,0,317,316,1,0,0,0,318,31,1,0,0,0,319,323,5,11,0,0,320,
        322,3,34,17,0,321,320,1,0,0,0,322,325,1,0,0,0,323,321,1,0,0,0,323,
        324,1,0,0,0,324,326,1,0,0,0,325,323,1,0,0,0,326,327,5,1,0,0,327,
        33,1,0,0,0,328,335,3,56,28,0,329,335,3,60,30,0,330,335,3,62,31,0,
        331,335,3,64,32,0,332,335,3,66,33,0,333,335,8,1,0,0,334,328,1,0,
        0,0,334,329,1,0,0,0,334,330,1,0,0,0,334,331,1,0,0,0,334,332,1,0,
        0,0,334,333,1,0,0,0,335,35,1,0,0,0,336,340,5,12,0,0,337,339,7,3,
        0,0,338,337,1,0,0,0,339,342,1,0,0,0,340,338,1,0,0,0,340,341,1,0,
        0,0,341,344,1,0,0,0,342,340,1,0,0,0,343,345,5,15,0,0,344,343,1,0,
        0,0,344,345,1,0,0,0,345,37,1,0,0,0,346,347,5,16,0,0,347,39,1,0,0,
        0,348,349,5,29,0,0,349,41,1,0,0,0,350,351,5,17,0,0,351,43,1,0,0,
        0,352,353,5,18,0,0,353,45,1,0,0,0,354,355,5,19,0,0,355,47,1,0,0,
        0,356,358,5,20,0,0,357,359,5,21,0,0,358,357,1,0,0,0,358,359,1,0,
        0,0,359,360,1,0,0,0,360,361,5,1,0,0,361,49,1,0,0,0,362,364,3,20,
        10,0,363,362,1,0,0,0,364,367,1,0,0,0,365,363,1,0,0,0,365,366,1,0,
        0,0,366,368,1,0,0,0,367,365,1,0,0,0,368,369,5,0,0,1,369,51,1,0,0,
        0,370,371,3,8,4,0,371,372,5,0,0,1,372,53,1,0,0,0,373,375,3,34,17,
        0,374,373,1,0,0,0,375,378,1,0,0,0,376,374,1,0,0,0,376,377,1,0,0,
        0,377,379,1,0,0,0,378,376,1,0,0,0,379,380,5,0,0,1,380,55,1,0,0,0,
        381,382,5,2,0,0,382,383,3,58,29,0,383,387,5,4,0,0,384,386,3,74,37,
        0,385,384,1,0,0,0,386,389,1,0,0,0,387,385,1,0,0,0,387,388,1,0,0,
        0,388,390,1,0,0,0,389,387,1,0,0,0,390,391,5,3,0,0,391,432,1,0,0,
        0,392,393,5,2,0,0,393,394,3,58,29,0,394,398,5,4,0,0,395,397,3,68,
        34,0,396,395,1,0,0,0,397,400,1,0,0,0,398,396,1,0,0,0,398,399,1,0,
        0,0,399,401,1,0,0,0,400,398,1,0,0,0,401,402,5,3,0,0,402,432,1,0,
        0,0,403,404,5,2,0,0,404,405,3,58,29,0,405,409,5,4,0,0,406,408,3,
        68,34,0,407,406,1,0,0,0,408,411,1,0,0,0,409,407,1,0,0,0,409,410,
        1,0,0,0,410,432,1,0,0,0,411,409,1,0,0,0,412,416,5,38,0,0,413,415,
        5,27,0,0,414,413,1,0,0,0,415,418,1,0,0,0,416,414,1,0,0,0,416,417,
        1,0,0,0,417,429,1,0,0,0,418,416,1,0,0,0,419,423,5,28,0,0,420,422,
        3,68,34,0,421,420,1,0,0,0,422,425,1,0,0,0,423,421,1,0,0,0,423,424,
        1,0,0,0,424,427,1,0,0,0,425,423,1,0,0,0,426,428,5,3,0,0,427,426,
        1,0,0,0,427,428,1,0,0,0,428,430,1,0,0,0,429,419,1,0,0,0,429,430,
        1,0,0,0,430,432,1,0,0,0,431,381,1,0,0,0,431,392,1,0,0,0,431,403,
        1,0,0,0,431,412,1,0,0,0,432,57,1,0,0,0,433,438,3,76,38,0,434,435,
        5,5,0,0,435,437,3,76,38,0,436,434,1,0,0,0,437,440,1,0,0,0,438,436,
        1,0,0,0,438,439,1,0,0,0,439,59,1,0,0,0,440,438,1,0,0,0,441,442,5,
        2,0,0,442,443,5,41,0,0,443,444,5,3,0,0,444,61,1,0,0,0,445,446,5,
        2,0,0,446,447,3,70,35,0,447,448,5,3,0,0,448,63,1,0,0,0,449,451,5,
        2,0,0,450,452,3,74,37,0,451,450,1,0,0,0,452,453,1,0,0,0,453,451,
        1,0,0,0,453,454,1,0,0,0,454,455,1,0,0,0,455,456,5,3,0,0,456,65,1,
        0,0,0,457,461,5,2,0,0,458,460,3,68,34,0,459,458,1,0,0,0,460,463,
        1,0,0,0,461,459,1,0,0,0,461,462,1,0,0,0,462,464,1,0,0,0,463,461,
        1,0,0,0,464,465,5,3,0,0,465,67,1,0,0,0,466,467,8,4,0,0,467,69,1,
        0,0,0,468,470,3,72,36,0,469,468,1,0,0,0,470,471,1,0,0,0,471,469,
        1,0,0,0,471,472,1,0,0,0,472,71,1,0,0,0,473,477,3,76,38,0,474,477,
        5,48,0,0,475,477,5,5,0,0,476,473,1,0,0,0,476,474,1,0,0,0,476,475,
        1,0,0,0,477,73,1,0,0,0,478,482,3,76,38,0,479,482,5,5,0,0,480,482,
        5,4,0,0,481,478,1,0,0,0,481,479,1,0,0,0,481,480,1,0,0,0,482,75,1,
        0,0,0,483,484,7,5,0,0,484,77,1,0,0,0,485,486,5,2,0,0,486,487,3,80,
        40,0,487,488,5,4,0,0,488,79,1,0,0,0,489,490,7,6,0,0,490,81,1,0,0,
        0,491,493,5,107,0,0,492,491,1,0,0,0,492,493,1,0,0,0,493,83,1,0,0,
        0,494,495,5,2,0,0,495,496,3,86,43,0,496,497,5,3,0,0,497,498,5,0,
        0,1,498,85,1,0,0,0,499,511,3,88,44,0,500,511,3,90,45,0,501,511,3,
        96,48,0,502,511,3,98,49,0,503,511,3,100,50,0,504,511,3,106,53,0,
        505,511,3,108,54,0,506,511,3,110,55,0,507,511,3,116,58,0,508,511,
        3,112,56,0,509,511,3,118,59,0,510,499,1,0,0,0,510,500,1,0,0,0,510,
        501,1,0,0,0,510,502,1,0,0,0,510,503,1,0,0,0,510,504,1,0,0,0,510,
        505,1,0,0,0,510,506,1,0,0,0,510,507,1,0,0,0,510,508,1,0,0,0,510,
        509,1,0,0,0,511,87,1,0,0,0,512,513,5,55,0,0,513,518,5,4,0,0,514,
        519,5,70,0,0,515,519,5,71,0,0,516,517,5,103,0,0,517,519,3,82,41,
        0,518,514,1,0,0,0,518,515,1,0,0,0,518,516,1,0,0,0,519,89,1,0,0,0,
        520,521,5,56,0,0,521,534,5,4,0,0,522,523,5,104,0,0,523,535,3,82,
        41,0,524,535,3,94,47,0,525,526,5,73,0,0,526,527,5,4,0,0,527,535,
        3,94,47,0,528,535,3,92,46,0,529,530,5,73,0,0,530,531,5,4,0,0,531,
        535,3,92,46,0,532,533,5,105,0,0,533,535,5,108,0,0,534,522,1,0,0,
        0,534,524,1,0,0,0,534,525,1,0,0,0,534,528,1,0,0,0,534,529,1,0,0,
        0,534,532,1,0,0,0,535,91,1,0,0,0,536,537,7,7,0,0,537,93,1,0,0,0,
        538,539,7,8,0,0,539,95,1,0,0,0,540,541,5,57,0,0,541,542,5,4,0,0,
        542,543,7,9,0,0,543,97,1,0,0,0,544,545,5,58,0,0,545,546,5,4,0,0,
        546,547,3,102,51,0,547,548,5,4,0,0,548,549,5,9,0,0,549,99,1,0,0,
        0,550,551,5,59,0,0,551,552,5,4,0,0,552,553,3,102,51,0,553,554,5,
        4,0,0,554,555,3,104,52,0,555,101,1,0,0,0,556,557,7,10,0,0,557,103,
        1,0,0,0,558,560,5,5,0,0,559,558,1,0,0,0,559,560,1,0,0,0,560,561,
        1,0,0,0,561,564,5,9,0,0,562,563,5,6,0,0,563,565,5,9,0,0,564,562,
        1,0,0,0,564,565,1,0,0,0,565,105,1,0,0,0,566,567,5,60,0,0,567,568,
        5,4,0,0,568,569,5,81,0,0,569,107,1,0,0,0,570,571,5,61,0,0,571,572,
        5,4,0,0,572,573,5,82,0,0,573,109,1,0,0,0,574,575,5,53,0,0,575,576,
        5,4,0,0,576,577,5,54,0,0,577,578,5,4,0,0,578,579,3,114,57,0,579,
        111,1,0,0,0,580,581,5,66,0,0,581,582,5,4,0,0,582,583,5,71,0,0,583,
        113,1,0,0,0,584,585,7,11,0,0,585,115,1,0,0,0,586,589,5,65,0,0,587,
        588,5,4,0,0,588,590,5,69,0,0,589,587,1,0,0,0,589,590,1,0,0,0,590,
        117,1,0,0,0,591,592,5,68,0,0,592,593,5,4,0,0,593,596,5,98,0,0,594,
        595,5,4,0,0,595,597,7,12,0,0,596,594,1,0,0,0,596,597,1,0,0,0,597,
        602,1,0,0,0,598,599,5,4,0,0,599,600,5,96,0,0,600,601,5,4,0,0,601,
        603,3,120,60,0,602,598,1,0,0,0,602,603,1,0,0,0,603,608,1,0,0,0,604,
        605,5,4,0,0,605,606,5,101,0,0,606,607,5,4,0,0,607,609,3,122,61,0,
        608,604,1,0,0,0,608,609,1,0,0,0,609,119,1,0,0,0,610,611,4,60,0,0,
        611,612,5,9,0,0,612,121,1,0,0,0,613,614,4,61,1,0,614,615,5,9,0,0,
        615,123,1,0,0,0,616,617,5,2,0,0,617,618,5,68,0,0,618,619,5,3,0,0,
        619,620,5,0,0,1,620,125,1,0,0,0,621,622,5,2,0,0,622,623,3,128,64,
        0,623,624,5,3,0,0,624,625,5,0,0,1,625,127,1,0,0,0,626,635,3,130,
        65,0,627,635,3,132,66,0,628,635,3,138,69,0,629,635,3,142,71,0,630,
        635,3,146,73,0,631,635,3,148,74,0,632,635,3,150,75,0,633,635,3,154,
        77,0,634,626,1,0,0,0,634,627,1,0,0,0,634,628,1,0,0,0,634,629,1,0,
        0,0,634,630,1,0,0,0,634,631,1,0,0,0,634,632,1,0,0,0,634,633,1,0,
        0,0,635,129,1,0,0,0,636,637,5,55,0,0,637,643,5,4,0,0,638,644,5,70,
        0,0,639,644,5,71,0,0,640,644,5,72,0,0,641,642,5,103,0,0,642,644,
        3,82,41,0,643,638,1,0,0,0,643,639,1,0,0,0,643,640,1,0,0,0,643,641,
        1,0,0,0,644,131,1,0,0,0,645,646,5,62,0,0,646,660,5,4,0,0,647,661,
        5,83,0,0,648,649,5,86,0,0,649,650,5,4,0,0,650,661,5,9,0,0,651,652,
        5,87,0,0,652,653,5,4,0,0,653,661,5,9,0,0,654,655,5,88,0,0,655,656,
        5,4,0,0,656,661,5,89,0,0,657,658,5,88,0,0,658,659,5,4,0,0,659,661,
        5,90,0,0,660,647,1,0,0,0,660,648,1,0,0,0,660,651,1,0,0,0,660,654,
        1,0,0,0,660,657,1,0,0,0,661,133,1,0,0,0,662,663,5,2,0,0,663,664,
        3,136,68,0,664,665,5,3,0,0,665,666,5,0,0,1,666,135,1,0,0,0,667,668,
        5,62,0,0,668,669,5,4,0,0,669,670,7,13,0,0,670,137,1,0,0,0,671,672,
        5,63,0,0,672,673,5,4,0,0,673,677,5,106,0,0,674,676,3,140,70,0,675,
        674,1,0,0,0,676,679,1,0,0,0,677,675,1,0,0,0,677,678,1,0,0,0,678,
        680,1,0,0,0,679,677,1,0,0,0,680,681,5,116,0,0,681,139,1,0,0,0,682,
        683,7,14,0,0,683,141,1,0,0,0,684,685,5,64,0,0,685,686,5,4,0,0,686,
        692,5,91,0,0,687,688,5,4,0,0,688,689,3,102,51,0,689,690,5,4,0,0,
        690,691,3,144,72,0,691,693,1,0,0,0,692,687,1,0,0,0,692,693,1,0,0,
        0,693,143,1,0,0,0,694,695,4,72,2,0,695,696,5,9,0,0,696,145,1,0,0,
        0,697,698,5,60,0,0,698,703,5,4,0,0,699,700,5,93,0,0,700,701,5,4,
        0,0,701,702,7,15,0,0,702,704,5,4,0,0,703,699,1,0,0,0,703,704,1,0,
        0,0,704,705,1,0,0,0,705,706,7,16,0,0,706,147,1,0,0,0,707,710,5,65,
        0,0,708,709,5,4,0,0,709,711,5,69,0,0,710,708,1,0,0,0,710,711,1,0,
        0,0,711,149,1,0,0,0,712,719,5,67,0,0,713,714,5,4,0,0,714,715,7,17,
        0,0,715,716,5,4,0,0,716,720,3,152,76,0,717,718,5,4,0,0,718,720,5,
        97,0,0,719,713,1,0,0,0,719,717,1,0,0,0,719,720,1,0,0,0,720,151,1,
        0,0,0,721,722,4,76,3,0,722,723,5,9,0,0,723,153,1,0,0,0,724,725,5,
        68,0,0,725,726,5,4,0,0,726,727,5,102,0,0,727,155,1,0,0,0,728,730,
        3,158,79,0,729,728,1,0,0,0,730,733,1,0,0,0,731,729,1,0,0,0,731,732,
        1,0,0,0,732,734,1,0,0,0,733,731,1,0,0,0,734,735,5,0,0,1,735,157,
        1,0,0,0,736,738,3,160,80,0,737,736,1,0,0,0,738,741,1,0,0,0,739,737,
        1,0,0,0,739,740,1,0,0,0,740,742,1,0,0,0,741,739,1,0,0,0,742,743,
        5,1,0,0,743,159,1,0,0,0,744,745,7,18,0,0,745,161,1,0,0,0,746,748,
        5,7,0,0,747,746,1,0,0,0,747,748,1,0,0,0,748,749,1,0,0,0,749,750,
        3,164,82,0,750,751,5,0,0,1,751,756,1,0,0,0,752,753,3,182,91,0,753,
        754,5,0,0,1,754,756,1,0,0,0,755,747,1,0,0,0,755,752,1,0,0,0,756,
        163,1,0,0,0,757,763,5,123,0,0,758,760,5,7,0,0,759,761,3,166,83,0,
        760,759,1,0,0,0,760,761,1,0,0,0,761,762,1,0,0,0,762,764,3,174,87,
        0,763,758,1,0,0,0,763,764,1,0,0,0,764,165,1,0,0,0,765,771,3,170,
        85,0,766,771,3,172,86,0,767,768,3,176,88,0,768,769,3,168,84,0,769,
        771,1,0,0,0,770,765,1,0,0,0,770,766,1,0,0,0,770,767,1,0,0,0,771,
        167,1,0,0,0,772,773,3,178,89,0,773,169,1,0,0,0,774,785,5,124,0,0,
        775,785,5,125,0,0,776,785,5,126,0,0,777,785,5,127,0,0,778,779,5,
        128,0,0,779,780,5,7,0,0,780,785,5,124,0,0,781,782,5,129,0,0,782,
        783,5,7,0,0,783,785,5,124,0,0,784,774,1,0,0,0,784,775,1,0,0,0,784,
        776,1,0,0,0,784,777,1,0,0,0,784,778,1,0,0,0,784,781,1,0,0,0,785,
        171,1,0,0,0,786,787,7,19,0,0,787,173,1,0,0,0,788,789,3,176,88,0,
        789,790,3,178,89,0,790,792,1,0,0,0,791,788,1,0,0,0,792,795,1,0,0,
        0,793,791,1,0,0,0,793,794,1,0,0,0,794,797,1,0,0,0,795,793,1,0,0,
        0,796,798,3,176,88,0,797,796,1,0,0,0,797,798,1,0,0,0,798,800,1,0,
        0,0,799,801,3,180,90,0,800,799,1,0,0,0,800,801,1,0,0,0,801,175,1,
        0,0,0,802,804,7,20,0,0,803,802,1,0,0,0,804,805,1,0,0,0,805,803,1,
        0,0,0,805,806,1,0,0,0,806,177,1,0,0,0,807,808,7,21,0,0,808,179,1,
        0,0,0,809,810,5,130,0,0,810,181,1,0,0,0,811,816,5,7,0,0,812,816,
        5,131,0,0,813,816,5,130,0,0,814,816,3,178,89,0,815,811,1,0,0,0,815,
        812,1,0,0,0,815,813,1,0,0,0,815,814,1,0,0,0,816,819,1,0,0,0,817,
        815,1,0,0,0,817,818,1,0,0,0,818,183,1,0,0,0,819,817,1,0,0,0,820,
        822,3,186,93,0,821,820,1,0,0,0,822,825,1,0,0,0,823,821,1,0,0,0,823,
        824,1,0,0,0,824,826,1,0,0,0,825,823,1,0,0,0,826,827,5,0,0,1,827,
        185,1,0,0,0,828,835,5,133,0,0,829,835,5,134,0,0,830,835,5,135,0,
        0,831,835,5,136,0,0,832,835,3,188,94,0,833,835,3,194,97,0,834,828,
        1,0,0,0,834,829,1,0,0,0,834,830,1,0,0,0,834,831,1,0,0,0,834,832,
        1,0,0,0,834,833,1,0,0,0,835,187,1,0,0,0,836,838,5,137,0,0,837,836,
        1,0,0,0,837,838,1,0,0,0,838,839,1,0,0,0,839,840,3,190,95,0,840,844,
        5,140,0,0,841,843,3,192,96,0,842,841,1,0,0,0,843,846,1,0,0,0,844,
        842,1,0,0,0,844,845,1,0,0,0,845,847,1,0,0,0,846,844,1,0,0,0,847,
        848,7,22,0,0,848,189,1,0,0,0,849,850,7,23,0,0,850,191,1,0,0,0,851,
        852,7,24,0,0,852,193,1,0,0,0,853,855,5,137,0,0,854,853,1,0,0,0,854,
        855,1,0,0,0,855,857,1,0,0,0,856,858,3,190,95,0,857,856,1,0,0,0,857,
        858,1,0,0,0,858,862,1,0,0,0,859,861,5,141,0,0,860,859,1,0,0,0,861,
        864,1,0,0,0,862,860,1,0,0,0,862,863,1,0,0,0,863,865,1,0,0,0,864,
        862,1,0,0,0,865,866,5,1,0,0,866,195,1,0,0,0,78,206,212,221,230,234,
        238,244,248,256,264,267,270,275,281,291,299,306,317,323,334,340,
        344,358,365,376,387,398,409,416,423,427,429,431,438,453,461,471,
        476,481,492,510,518,534,559,564,589,596,602,608,634,643,660,677,
        692,703,710,719,731,739,747,755,760,763,770,784,793,797,800,805,
        815,817,823,834,837,844,854,857,862
    ];

    private static __ATN: antlr.ATN;
    public static get _ATN(): antlr.ATN {
        if (!MdTemplateParser.__ATN) {
            MdTemplateParser.__ATN = new antlr.ATNDeserializer().deserialize(MdTemplateParser._serializedATN);
        }

        return MdTemplateParser.__ATN;
    }


    private static readonly vocabulary = new antlr.Vocabulary(MdTemplateParser.literalNames, MdTemplateParser.symbolicNames, []);

    public override get vocabulary(): antlr.Vocabulary {
        return MdTemplateParser.vocabulary;
    }

    private static readonly decisionsToDFA = MdTemplateParser._ATN.decisionToState.map( (ds: antlr.DecisionState, index: number) => new antlr.DFA(ds, index) );
}

export class DocumentContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public frontmatter(): FrontmatterContext | null {
        return this.getRuleContext(0, FrontmatterContext);
    }
    public body(): BodyContext | null {
        return this.getRuleContext(0, BodyContext);
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public fmUnclosed(): FmUnclosedContext | null {
        return this.getRuleContext(0, FmUnclosedContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_document;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDocument) {
             listener.enterDocument(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDocument) {
             listener.exitDocument(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDocument) {
            return visitor.visitDocument(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FrontmatterContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_OPEN(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_OPEN, 0)!;
    }
    public FM_CLOSE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_CLOSE, 0)!;
    }
    public fmLine(): FmLineContext[];
    public fmLine(i: number): FmLineContext | null;
    public fmLine(i?: number): FmLineContext[] | FmLineContext | null {
        if (i === undefined) {
            return this.getRuleContexts(FmLineContext);
        }

        return this.getRuleContext(i, FmLineContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_frontmatter;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFrontmatter) {
             listener.enterFrontmatter(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFrontmatter) {
             listener.exitFrontmatter(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFrontmatter) {
            return visitor.visitFrontmatter(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmUnclosedContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_OPEN(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_OPEN, 0)!;
    }
    public fmLine(): FmLineContext[];
    public fmLine(i: number): FmLineContext | null;
    public fmLine(i?: number): FmLineContext[] | FmLineContext | null {
        if (i === undefined) {
            return this.getRuleContexts(FmLineContext);
        }

        return this.getRuleContext(i, FmLineContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmUnclosed;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmUnclosed) {
             listener.enterFmUnclosed(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmUnclosed) {
             listener.exitFmUnclosed(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmUnclosed) {
            return visitor.visitFmUnclosed(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public fmFilenameLine(): FmFilenameLineContext | null {
        return this.getRuleContext(0, FmFilenameLineContext);
    }
    public fmUniqueNamesLine(): FmUniqueNamesLineContext | null {
        return this.getRuleContext(0, FmUniqueNamesLineContext);
    }
    public fmCommentLine(): FmCommentLineContext | null {
        return this.getRuleContext(0, FmCommentLineContext);
    }
    public fmKeyLine(): FmKeyLineContext | null {
        return this.getRuleContext(0, FmKeyLineContext);
    }
    public fmBlankLine(): FmBlankLineContext | null {
        return this.getRuleContext(0, FmBlankLineContext);
    }
    public fmOtherLine(): FmOtherLineContext | null {
        return this.getRuleContext(0, FmOtherLineContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmLine) {
             listener.enterFmLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmLine) {
             listener.exitFmLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmLine) {
            return visitor.visitFmLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmFilenameLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_LINE_HASH(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_LINE_HASH, 0)!;
    }
    public tagCandidate(): TagCandidateContext {
        return this.getRuleContext(0, TagCandidateContext)!;
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public WS(): antlr.TerminalNode[];
    public WS(i: number): antlr.TerminalNode | null;
    public WS(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.WS);
    	} else {
    		return this.getToken(MdTemplateParser.WS, i);
    	}
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmFilenameLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmFilenameLine) {
             listener.enterFmFilenameLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmFilenameLine) {
             listener.exitFmFilenameLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmFilenameLine) {
            return visitor.visitFmFilenameLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmUniqueNamesLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_LINE_HASH(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_LINE_HASH, 0)!;
    }
    public tagBareBracket(): TagBareBracketContext {
        return this.getRuleContext(0, TagBareBracketContext)!;
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public WS(): antlr.TerminalNode[];
    public WS(i: number): antlr.TerminalNode | null;
    public WS(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.WS);
    	} else {
    		return this.getToken(MdTemplateParser.WS, i);
    	}
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmUniqueNamesLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmUniqueNamesLine) {
             listener.enterFmUniqueNamesLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmUniqueNamesLine) {
             listener.exitFmUniqueNamesLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmUniqueNamesLine) {
            return visitor.visitFmUniqueNamesLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmCommentLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_LINE_HASH(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_LINE_HASH, 0)!;
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public fmCommentItem(): FmCommentItemContext[];
    public fmCommentItem(i: number): FmCommentItemContext | null;
    public fmCommentItem(i?: number): FmCommentItemContext[] | FmCommentItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(FmCommentItemContext);
        }

        return this.getRuleContext(i, FmCommentItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmCommentLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmCommentLine) {
             listener.enterFmCommentLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmCommentLine) {
             listener.exitFmCommentLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmCommentLine) {
            return visitor.visitFmCommentLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmKeyLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_KEY_BARE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FM_KEY_BARE, 0);
    }
    public FM_KEY(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FM_KEY, 0);
    }
    public NL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NL, 0);
    }
    public fmValue(): FmValueContext | null {
        return this.getRuleContext(0, FmValueContext);
    }
    public fmInlineComment(): FmInlineCommentContext | null {
        return this.getRuleContext(0, FmInlineCommentContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmKeyLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmKeyLine) {
             listener.enterFmKeyLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmKeyLine) {
             listener.exitFmKeyLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmKeyLine) {
            return visitor.visitFmKeyLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmValueContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_QUOTED(): antlr.TerminalNode[];
    public FM_QUOTED(i: number): antlr.TerminalNode | null;
    public FM_QUOTED(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.FM_QUOTED);
    	} else {
    		return this.getToken(MdTemplateParser.FM_QUOTED, i);
    	}
    }
    public FM_PLAIN_TEXT(): antlr.TerminalNode[];
    public FM_PLAIN_TEXT(i: number): antlr.TerminalNode | null;
    public FM_PLAIN_TEXT(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.FM_PLAIN_TEXT);
    	} else {
    		return this.getToken(MdTemplateParser.FM_PLAIN_TEXT, i);
    	}
    }
    public FM_FLOW_OPEN(): antlr.TerminalNode[];
    public FM_FLOW_OPEN(i: number): antlr.TerminalNode | null;
    public FM_FLOW_OPEN(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.FM_FLOW_OPEN);
    	} else {
    		return this.getToken(MdTemplateParser.FM_FLOW_OPEN, i);
    	}
    }
    public FM_FLOW_CLOSE(): antlr.TerminalNode[];
    public FM_FLOW_CLOSE(i: number): antlr.TerminalNode | null;
    public FM_FLOW_CLOSE(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.FM_FLOW_CLOSE);
    	} else {
    		return this.getToken(MdTemplateParser.FM_FLOW_CLOSE, i);
    	}
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmValue;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmValue) {
             listener.enterFmValue(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmValue) {
             listener.exitFmValue(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmValue) {
            return visitor.visitFmValue(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmInlineCommentContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_COMMENT_HASH(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_COMMENT_HASH, 0)!;
    }
    public fmCommentItem(): FmCommentItemContext[];
    public fmCommentItem(i: number): FmCommentItemContext | null;
    public fmCommentItem(i?: number): FmCommentItemContext[] | FmCommentItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(FmCommentItemContext);
        }

        return this.getRuleContext(i, FmCommentItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmInlineComment;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmInlineComment) {
             listener.enterFmInlineComment(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmInlineComment) {
             listener.exitFmInlineComment(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmInlineComment) {
            return visitor.visitFmInlineComment(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmCommentItemContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public tagCandidate(): TagCandidateContext | null {
        return this.getRuleContext(0, TagCandidateContext);
    }
    public tagRuleMarker(): TagRuleMarkerContext | null {
        return this.getRuleContext(0, TagRuleMarkerContext);
    }
    public tagBareBracket(): TagBareBracketContext | null {
        return this.getRuleContext(0, TagBareBracketContext);
    }
    public tagShapedBracket(): TagShapedBracketContext | null {
        return this.getRuleContext(0, TagShapedBracketContext);
    }
    public tagProseBracket(): TagProseBracketContext | null {
        return this.getRuleContext(0, TagProseBracketContext);
    }
    public fmHintWord(): FmHintWordContext | null {
        return this.getRuleContext(0, FmHintWordContext);
    }
    public NL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NL, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmCommentItem;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmCommentItem) {
             listener.enterFmCommentItem(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmCommentItem) {
             listener.exitFmCommentItem(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmCommentItem) {
            return visitor.visitFmCommentItem(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmHintWordContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public DATE_PLACEHOLDER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DATE_PLACEHOLDER, 0);
    }
    public ISO(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.ISO, 0);
    }
    public URL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.URL, 0);
    }
    public LIEN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIEN, 0);
    }
    public PATH(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PATH, 0);
    }
    public ALIAS_MARK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.ALIAS_MARK, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmHintWord;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmHintWord) {
             listener.enterFmHintWord(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmHintWord) {
             listener.exitFmHintWord(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmHintWord) {
            return visitor.visitFmHintWord(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmBlankLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_BLANK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_BLANK, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmBlankLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmBlankLine) {
             listener.enterFmBlankLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmBlankLine) {
             listener.exitFmBlankLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmBlankLine) {
            return visitor.visitFmBlankLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmOtherLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FM_LINE_START(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FM_LINE_START, 0)!;
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public FM_TEXT_REST(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FM_TEXT_REST, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmOtherLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmOtherLine) {
             listener.enterFmOtherLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmOtherLine) {
             listener.exitFmOtherLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmOtherLine) {
            return visitor.visitFmOtherLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public bodyBlock(): BodyBlockContext[];
    public bodyBlock(i: number): BodyBlockContext | null;
    public bodyBlock(i?: number): BodyBlockContext[] | BodyBlockContext | null {
        if (i === undefined) {
            return this.getRuleContexts(BodyBlockContext);
        }

        return this.getRuleContext(i, BodyBlockContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_body;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBody) {
             listener.enterBody(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBody) {
             listener.exitBody(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBody) {
            return visitor.visitBody(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyBlockContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public bodyHeading(): BodyHeadingContext | null {
        return this.getRuleContext(0, BodyHeadingContext);
    }
    public bodyFence(): BodyFenceContext | null {
        return this.getRuleContext(0, BodyFenceContext);
    }
    public bodyTableRow(): BodyTableRowContext | null {
        return this.getRuleContext(0, BodyTableRowContext);
    }
    public bodyBreakLine(): BodyBreakLineContext | null {
        return this.getRuleContext(0, BodyBreakLineContext);
    }
    public bodyListItem(): BodyListItemContext | null {
        return this.getRuleContext(0, BodyListItemContext);
    }
    public bodyHtmlComment(): BodyHtmlCommentContext | null {
        return this.getRuleContext(0, BodyHtmlCommentContext);
    }
    public bodyBlankLine(): BodyBlankLineContext | null {
        return this.getRuleContext(0, BodyBlankLineContext);
    }
    public bodyTextLine(): BodyTextLineContext | null {
        return this.getRuleContext(0, BodyTextLineContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyBlock;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyBlock) {
             listener.enterBodyBlock(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyBlock) {
             listener.exitBodyBlock(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyBlock) {
            return visitor.visitBodyBlock(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyHeadingContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public H_OPEN(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.H_OPEN, 0)!;
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public bodyHeadingItem(): BodyHeadingItemContext[];
    public bodyHeadingItem(i: number): BodyHeadingItemContext | null;
    public bodyHeadingItem(i?: number): BodyHeadingItemContext[] | BodyHeadingItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(BodyHeadingItemContext);
        }

        return this.getRuleContext(i, BodyHeadingItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyHeading;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyHeading) {
             listener.enterBodyHeading(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyHeading) {
             listener.exitBodyHeading(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyHeading) {
            return visitor.visitBodyHeading(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyHeadingItemContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public tagCandidate(): TagCandidateContext | null {
        return this.getRuleContext(0, TagCandidateContext);
    }
    public tagRuleMarker(): TagRuleMarkerContext | null {
        return this.getRuleContext(0, TagRuleMarkerContext);
    }
    public tagBareBracket(): TagBareBracketContext | null {
        return this.getRuleContext(0, TagBareBracketContext);
    }
    public tagShapedBracket(): TagShapedBracketContext | null {
        return this.getRuleContext(0, TagShapedBracketContext);
    }
    public tagProseBracket(): TagProseBracketContext | null {
        return this.getRuleContext(0, TagProseBracketContext);
    }
    public NL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NL, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyHeadingItem;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyHeadingItem) {
             listener.enterBodyHeadingItem(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyHeadingItem) {
             listener.exitBodyHeadingItem(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyHeadingItem) {
            return visitor.visitBodyHeadingItem(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyFenceContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FENCE_OPEN(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FENCE_OPEN, 0)!;
    }
    public FENCE_CLOSE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FENCE_CLOSE, 0);
    }
    public FENCE_NL(): antlr.TerminalNode[];
    public FENCE_NL(i: number): antlr.TerminalNode | null;
    public FENCE_NL(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.FENCE_NL);
    	} else {
    		return this.getToken(MdTemplateParser.FENCE_NL, i);
    	}
    }
    public FENCE_LINE(): antlr.TerminalNode[];
    public FENCE_LINE(i: number): antlr.TerminalNode | null;
    public FENCE_LINE(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.FENCE_LINE);
    	} else {
    		return this.getToken(MdTemplateParser.FENCE_LINE, i);
    	}
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyFence;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyFence) {
             listener.enterBodyFence(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyFence) {
             listener.exitBodyFence(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyFence) {
            return visitor.visitBodyFence(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyTableRowContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public BODY_TABLE_ROW(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.BODY_TABLE_ROW, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyTableRow;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyTableRow) {
             listener.enterBodyTableRow(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyTableRow) {
             listener.exitBodyTableRow(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyTableRow) {
            return visitor.visitBodyTableRow(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyBreakLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public BODY_BREAK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.BODY_BREAK, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyBreakLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyBreakLine) {
             listener.enterBodyBreakLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyBreakLine) {
             listener.exitBodyBreakLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyBreakLine) {
            return visitor.visitBodyBreakLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyListItemContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public BODY_LIST_ITEM(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.BODY_LIST_ITEM, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyListItem;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyListItem) {
             listener.enterBodyListItem(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyListItem) {
             listener.exitBodyListItem(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyListItem) {
            return visitor.visitBodyListItem(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyHtmlCommentContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public BODY_HTML_COMMENT(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.BODY_HTML_COMMENT, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyHtmlComment;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyHtmlComment) {
             listener.enterBodyHtmlComment(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyHtmlComment) {
             listener.exitBodyHtmlComment(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyHtmlComment) {
            return visitor.visitBodyHtmlComment(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyBlankLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public BODY_BLANK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.BODY_BLANK, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyBlankLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyBlankLine) {
             listener.enterBodyBlankLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyBlankLine) {
             listener.exitBodyBlankLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyBlankLine) {
            return visitor.visitBodyBlankLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyTextLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public BODY_TEXT_START(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.BODY_TEXT_START, 0)!;
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public BODY_TEXT_REST(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.BODY_TEXT_REST, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyTextLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyTextLine) {
             listener.enterBodyTextLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyTextLine) {
             listener.exitBodyTextLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyTextLine) {
            return visitor.visitBodyTextLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmInlineCommentEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public fmCommentItem(): FmCommentItemContext[];
    public fmCommentItem(i: number): FmCommentItemContext | null;
    public fmCommentItem(i?: number): FmCommentItemContext[] | FmCommentItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(FmCommentItemContext);
        }

        return this.getRuleContext(i, FmCommentItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmInlineCommentEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmInlineCommentEntry) {
             listener.enterFmInlineCommentEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmInlineCommentEntry) {
             listener.exitFmInlineCommentEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmInlineCommentEntry) {
            return visitor.visitFmInlineCommentEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmFilenameLineEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public fmFilenameLine(): FmFilenameLineContext {
        return this.getRuleContext(0, FmFilenameLineContext)!;
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmFilenameLineEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmFilenameLineEntry) {
             listener.enterFmFilenameLineEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmFilenameLineEntry) {
             listener.exitFmFilenameLineEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmFilenameLineEntry) {
            return visitor.visitFmFilenameLineEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyHeadingTextEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public bodyHeadingItem(): BodyHeadingItemContext[];
    public bodyHeadingItem(i: number): BodyHeadingItemContext | null;
    public bodyHeadingItem(i?: number): BodyHeadingItemContext[] | BodyHeadingItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(BodyHeadingItemContext);
        }

        return this.getRuleContext(i, BodyHeadingItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyHeadingTextEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyHeadingTextEntry) {
             listener.enterBodyHeadingTextEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyHeadingTextEntry) {
             listener.exitBodyHeadingTextEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyHeadingTextEntry) {
            return visitor.visitBodyHeadingTextEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagCandidateContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagCandidate;
    }
    public override copyFrom(ctx: TagCandidateContext): void {
        super.copyFrom(ctx);
    }
}
export class TagShapedCandidateContext extends TagCandidateContext {
    public constructor(ctx: TagCandidateContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public tagName(): TagNameContext {
        return this.getRuleContext(0, TagNameContext)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public tagShapePiece(): TagShapePieceContext[];
    public tagShapePiece(i: number): TagShapePieceContext | null;
    public tagShapePiece(i?: number): TagShapePieceContext[] | TagShapePieceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagShapePieceContext);
        }

        return this.getRuleContext(i, TagShapePieceContext);
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagShapedCandidate) {
             listener.enterTagShapedCandidate(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagShapedCandidate) {
             listener.exitTagShapedCandidate(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagShapedCandidate) {
            return visitor.visitTagShapedCandidate(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}
export class TagClosedCandidateContext extends TagCandidateContext {
    public constructor(ctx: TagCandidateContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public tagName(): TagNameContext {
        return this.getRuleContext(0, TagNameContext)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public tagBracketItem(): TagBracketItemContext[];
    public tagBracketItem(i: number): TagBracketItemContext | null;
    public tagBracketItem(i?: number): TagBracketItemContext[] | TagBracketItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagBracketItemContext);
        }

        return this.getRuleContext(i, TagBracketItemContext);
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagClosedCandidate) {
             listener.enterTagClosedCandidate(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagClosedCandidate) {
             listener.exitTagClosedCandidate(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagClosedCandidate) {
            return visitor.visitTagClosedCandidate(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}
export class TagUnclosedCandidateContext extends TagCandidateContext {
    public constructor(ctx: TagCandidateContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public tagName(): TagNameContext {
        return this.getRuleContext(0, TagNameContext)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public tagBracketItem(): TagBracketItemContext[];
    public tagBracketItem(i: number): TagBracketItemContext | null;
    public tagBracketItem(i?: number): TagBracketItemContext[] | TagBracketItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagBracketItemContext);
        }

        return this.getRuleContext(i, TagBracketItemContext);
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagUnclosedCandidate) {
             listener.enterTagUnclosedCandidate(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagUnclosedCandidate) {
             listener.exitTagUnclosedCandidate(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagUnclosedCandidate) {
            return visitor.visitTagUnclosedCandidate(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}
export class TagPatternCandidateContext extends TagCandidateContext {
    public constructor(ctx: TagCandidateContext) {
        super(ctx.parent, ctx.invokingState);
        super.copyFrom(ctx);
    }
    public PATTERN_OPEN(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.PATTERN_OPEN, 0)!;
    }
    public QUOTED(): antlr.TerminalNode[];
    public QUOTED(i: number): antlr.TerminalNode | null;
    public QUOTED(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.QUOTED);
    	} else {
    		return this.getToken(MdTemplateParser.QUOTED, i);
    	}
    }
    public QUOTED_END(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.QUOTED_END, 0);
    }
    public tagBracketItem(): TagBracketItemContext[];
    public tagBracketItem(i: number): TagBracketItemContext | null;
    public tagBracketItem(i?: number): TagBracketItemContext[] | TagBracketItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagBracketItemContext);
        }

        return this.getRuleContext(i, TagBracketItemContext);
    }
    public RBRACK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.RBRACK, 0);
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagPatternCandidate) {
             listener.enterTagPatternCandidate(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagPatternCandidate) {
             listener.exitTagPatternCandidate(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagPatternCandidate) {
            return visitor.visitTagPatternCandidate(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagNameContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public tagWord(): TagWordContext[];
    public tagWord(i: number): TagWordContext | null;
    public tagWord(i?: number): TagWordContext[] | TagWordContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagWordContext);
        }

        return this.getRuleContext(i, TagWordContext);
    }
    public DASH(): antlr.TerminalNode[];
    public DASH(i: number): antlr.TerminalNode | null;
    public DASH(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.DASH);
    	} else {
    		return this.getToken(MdTemplateParser.DASH, i);
    	}
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagName;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagName) {
             listener.enterTagName(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagName) {
             listener.exitTagName(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagName) {
            return visitor.visitTagName(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagRuleMarkerContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public RULE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RULE, 0)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagRuleMarker;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagRuleMarker) {
             listener.enterTagRuleMarker(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagRuleMarker) {
             listener.exitTagRuleMarker(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagRuleMarker) {
            return visitor.visitTagRuleMarker(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagBareBracketContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public tagHintName(): TagHintNameContext {
        return this.getRuleContext(0, TagHintNameContext)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagBareBracket;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagBareBracket) {
             listener.enterTagBareBracket(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagBareBracket) {
             listener.exitTagBareBracket(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagBareBracket) {
            return visitor.visitTagBareBracket(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagShapedBracketContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public tagShapePiece(): TagShapePieceContext[];
    public tagShapePiece(i: number): TagShapePieceContext | null;
    public tagShapePiece(i?: number): TagShapePieceContext[] | TagShapePieceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagShapePieceContext);
        }

        return this.getRuleContext(i, TagShapePieceContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagShapedBracket;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagShapedBracket) {
             listener.enterTagShapedBracket(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagShapedBracket) {
             listener.exitTagShapedBracket(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagShapedBracket) {
            return visitor.visitTagShapedBracket(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagProseBracketContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public tagBracketItem(): TagBracketItemContext[];
    public tagBracketItem(i: number): TagBracketItemContext | null;
    public tagBracketItem(i?: number): TagBracketItemContext[] | TagBracketItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagBracketItemContext);
        }

        return this.getRuleContext(i, TagBracketItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagProseBracket;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagProseBracket) {
             listener.enterTagProseBracket(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagProseBracket) {
             listener.exitTagProseBracket(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagProseBracket) {
            return visitor.visitTagProseBracket(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagBracketItemContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public RBRACK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.RBRACK, 0);
    }
    public NL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NL, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagBracketItem;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagBracketItem) {
             listener.enterTagBracketItem(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagBracketItem) {
             listener.exitTagBracketItem(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagBracketItem) {
            return visitor.visitTagBracketItem(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagHintNameContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public tagHintPiece(): TagHintPieceContext[];
    public tagHintPiece(i: number): TagHintPieceContext | null;
    public tagHintPiece(i?: number): TagHintPieceContext[] | TagHintPieceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(TagHintPieceContext);
        }

        return this.getRuleContext(i, TagHintPieceContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagHintName;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagHintName) {
             listener.enterTagHintName(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagHintName) {
             listener.exitTagHintName(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagHintName) {
            return visitor.visitTagHintName(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagHintPieceContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public tagWord(): TagWordContext | null {
        return this.getRuleContext(0, TagWordContext);
    }
    public UWORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.UWORD, 0);
    }
    public DASH(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DASH, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagHintPiece;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagHintPiece) {
             listener.enterTagHintPiece(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagHintPiece) {
             listener.exitTagHintPiece(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagHintPiece) {
            return visitor.visitTagHintPiece(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagShapePieceContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public tagWord(): TagWordContext | null {
        return this.getRuleContext(0, TagWordContext);
    }
    public DASH(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DASH, 0);
    }
    public COLON(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.COLON, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagShapePiece;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagShapePiece) {
             listener.enterTagShapePiece(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagShapePiece) {
             listener.exitTagShapePiece(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagShapePiece) {
            return visitor.visitTagShapePiece(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagWordContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public ALNUM(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.ALNUM, 0);
    }
    public NUMBER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NUMBER, 0);
    }
    public WORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.WORD, 0);
    }
    public RULE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.RULE, 0);
    }
    public ISO(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.ISO, 0);
    }
    public URL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.URL, 0);
    }
    public LIEN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIEN, 0);
    }
    public PATH(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PATH, 0);
    }
    public DATE_PLACEHOLDER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DATE_PLACEHOLDER, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagWord;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagWord) {
             listener.enterTagWord(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagWord) {
             listener.exitTagWord(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagWord) {
            return visitor.visitTagWord(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagFamilyEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public tagFamily(): TagFamilyContext {
        return this.getRuleContext(0, TagFamilyContext)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagFamilyEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagFamilyEntry) {
             listener.enterTagFamilyEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagFamilyEntry) {
             listener.exitTagFamilyEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagFamilyEntry) {
            return visitor.visitTagFamilyEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagFamilyContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public PRESENCE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PRESENCE, 0);
    }
    public FORMAT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FORMAT, 0);
    }
    public VALUE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.VALUE, 0);
    }
    public COUNT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.COUNT, 0);
    }
    public RANGE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.RANGE, 0);
    }
    public ORDER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.ORDER, 0);
    }
    public IO(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.IO, 0);
    }
    public CONTENT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.CONTENT, 0);
    }
    public FILENAME_CS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FILENAME_CS, 0);
    }
    public PATTERN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PATTERN, 0);
    }
    public REPEAT_RULES(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.REPEAT_RULES, 0);
    }
    public UNIQUE_HEADINGS_NAMES(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.UNIQUE_HEADINGS_NAMES, 0);
    }
    public FRONTMATTER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FRONTMATTER, 0);
    }
    public TOC(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.TOC, 0);
    }
    public NUMBERING(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NUMBERING, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagFamily;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagFamily) {
             listener.enterTagFamily(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagFamily) {
             listener.exitTagFamily(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagFamily) {
            return visitor.visitTagFamily(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagFreeTextContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FREE_TEXT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FREE_TEXT, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagFreeText;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagFreeText) {
             listener.enterTagFreeText(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagFreeText) {
             listener.exitTagFreeText(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagFreeText) {
            return visitor.visitTagFreeText(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmTagEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public fmTagBody(): FmTagBodyContext {
        return this.getRuleContext(0, FmTagBodyContext)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmTagEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmTagEntry) {
             listener.enterFmTagEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmTagEntry) {
             listener.exitFmTagEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmTagEntry) {
            return visitor.visitFmTagEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmTagBodyContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public fmPresenceTag(): FmPresenceTagContext | null {
        return this.getRuleContext(0, FmPresenceTagContext);
    }
    public fmFormatTag(): FmFormatTagContext | null {
        return this.getRuleContext(0, FmFormatTagContext);
    }
    public fmValueTag(): FmValueTagContext | null {
        return this.getRuleContext(0, FmValueTagContext);
    }
    public fmCountTag(): FmCountTagContext | null {
        return this.getRuleContext(0, FmCountTagContext);
    }
    public fmRangeTag(): FmRangeTagContext | null {
        return this.getRuleContext(0, FmRangeTagContext);
    }
    public fmOrderTag(): FmOrderTagContext | null {
        return this.getRuleContext(0, FmOrderTagContext);
    }
    public fmIoTag(): FmIoTagContext | null {
        return this.getRuleContext(0, FmIoTagContext);
    }
    public fmFilenameTag(): FmFilenameTagContext | null {
        return this.getRuleContext(0, FmFilenameTagContext);
    }
    public fmUniqueNamesTag(): FmUniqueNamesTagContext | null {
        return this.getRuleContext(0, FmUniqueNamesTagContext);
    }
    public fmFrontmatterTag(): FmFrontmatterTagContext | null {
        return this.getRuleContext(0, FmFrontmatterTagContext);
    }
    public fmNumberingTag(): FmNumberingTagContext | null {
        return this.getRuleContext(0, FmNumberingTagContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmTagBody;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmTagBody) {
             listener.enterFmTagBody(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmTagBody) {
             listener.exitFmTagBody(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmTagBody) {
            return visitor.visitFmTagBody(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmPresenceTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public PRESENCE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.PRESENCE, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public REQUIRED(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.REQUIRED, 0);
    }
    public OPTIONAL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.OPTIONAL, 0);
    }
    public CONDITIONAL_ARG(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.CONDITIONAL_ARG, 0);
    }
    public tagFreeText(): TagFreeTextContext | null {
        return this.getRuleContext(0, TagFreeTextContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmPresenceTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmPresenceTag) {
             listener.enterFmPresenceTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmPresenceTag) {
             listener.exitFmPresenceTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmPresenceTag) {
            return visitor.visitFmPresenceTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmFormatTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FORMAT(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FORMAT, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public CONSTANT_ARG(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.CONSTANT_ARG, 0);
    }
    public tagFreeText(): TagFreeTextContext | null {
        return this.getRuleContext(0, TagFreeTextContext);
    }
    public fmCaseStyle(): FmCaseStyleContext | null {
        return this.getRuleContext(0, FmCaseStyleContext);
    }
    public ELEMENTS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.ELEMENTS, 0);
    }
    public fmShape(): FmShapeContext | null {
        return this.getRuleContext(0, FmShapeContext);
    }
    public SCHEME_ARG(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SCHEME_ARG, 0);
    }
    public SCHEME_TEXT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SCHEME_TEXT, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmFormatTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmFormatTag) {
             listener.enterFmFormatTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmFormatTag) {
             listener.exitFmFormatTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmFormatTag) {
            return visitor.visitFmFormatTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmShapeContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public SEMVER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SEMVER, 0);
    }
    public DATE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DATE, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmShape;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmShape) {
             listener.enterFmShape(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmShape) {
             listener.exitFmShape(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmShape) {
            return visitor.visitFmShape(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmCaseStyleContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public SNAKE_CASE_CS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SNAKE_CASE_CS, 0);
    }
    public SNAKE_CASE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SNAKE_CASE, 0);
    }
    public KEBAB_CASE_CS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.KEBAB_CASE_CS, 0);
    }
    public KEBAB_CASE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.KEBAB_CASE, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmCaseStyle;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmCaseStyle) {
             listener.enterFmCaseStyle(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmCaseStyle) {
             listener.exitFmCaseStyle(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmCaseStyle) {
            return visitor.visitFmCaseStyle(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmValueTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public VALUE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.VALUE, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public FILENAME_CS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FILENAME_CS, 0);
    }
    public FILENAME(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FILENAME, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmValueTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmValueTag) {
             listener.enterFmValueTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmValueTag) {
             listener.exitFmValueTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmValueTag) {
            return visitor.visitFmValueTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmCountTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public COUNT(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COUNT, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public fmBound(): FmBoundContext {
        return this.getRuleContext(0, FmBoundContext)!;
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBER, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmCountTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmCountTag) {
             listener.enterFmCountTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmCountTag) {
             listener.exitFmCountTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmCountTag) {
            return visitor.visitFmCountTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmRangeTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public RANGE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RANGE, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public fmBound(): FmBoundContext {
        return this.getRuleContext(0, FmBoundContext)!;
    }
    public fmSignedNumber(): FmSignedNumberContext {
        return this.getRuleContext(0, FmSignedNumberContext)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmRangeTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmRangeTag) {
             listener.enterFmRangeTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmRangeTag) {
             listener.exitFmRangeTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmRangeTag) {
            return visitor.visitFmRangeTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmBoundContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public MIN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.MIN, 0);
    }
    public MAX(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.MAX, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmBound;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmBound) {
             listener.enterFmBound(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmBound) {
             listener.exitFmBound(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmBound) {
            return visitor.visitFmBound(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmSignedNumberContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode[];
    public NUMBER(i: number): antlr.TerminalNode | null;
    public NUMBER(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.NUMBER);
    	} else {
    		return this.getToken(MdTemplateParser.NUMBER, i);
    	}
    }
    public DASH(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DASH, 0);
    }
    public DOT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DOT, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmSignedNumber;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmSignedNumber) {
             listener.enterFmSignedNumber(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmSignedNumber) {
             listener.exitFmSignedNumber(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmSignedNumber) {
            return visitor.visitFmSignedNumber(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmOrderTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public ORDER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.ORDER, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public ASCENDING(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.ASCENDING, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmOrderTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmOrderTag) {
             listener.enterFmOrderTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmOrderTag) {
             listener.exitFmOrderTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmOrderTag) {
            return visitor.visitFmOrderTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmIoTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public IO(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.IO, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public EXISTS(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EXISTS, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmIoTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmIoTag) {
             listener.enterFmIoTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmIoTag) {
             listener.exitFmIoTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmIoTag) {
            return visitor.visitFmIoTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmFilenameTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FILENAME_CS(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FILENAME_CS, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public CASE_CS(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.CASE_CS, 0)!;
    }
    public fmConvention(): FmConventionContext {
        return this.getRuleContext(0, FmConventionContext)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmFilenameTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmFilenameTag) {
             listener.enterFmFilenameTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmFilenameTag) {
             listener.exitFmFilenameTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmFilenameTag) {
            return visitor.visitFmFilenameTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmFrontmatterTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public FRONTMATTER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.FRONTMATTER, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public OPTIONAL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.OPTIONAL, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmFrontmatterTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmFrontmatterTag) {
             listener.enterFmFrontmatterTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmFrontmatterTag) {
             listener.exitFmFrontmatterTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmFrontmatterTag) {
            return visitor.visitFmFrontmatterTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmConventionContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public SNAKE_CASE_CS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SNAKE_CASE_CS, 0);
    }
    public KEBAB_CASE_CS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.KEBAB_CASE_CS, 0);
    }
    public CAMEL_CASE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.CAMEL_CASE, 0);
    }
    public PASCAL_CASE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PASCAL_CASE, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmConvention;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmConvention) {
             listener.enterFmConvention(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmConvention) {
             listener.exitFmConvention(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmConvention) {
            return visitor.visitFmConvention(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmUniqueNamesTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public UNIQUE_HEADINGS_NAMES(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.UNIQUE_HEADINGS_NAMES, 0)!;
    }
    public COLON(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.COLON, 0);
    }
    public COMPARE_NUMBERING(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.COMPARE_NUMBERING, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmUniqueNamesTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmUniqueNamesTag) {
             listener.enterFmUniqueNamesTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmUniqueNamesTag) {
             listener.exitFmUniqueNamesTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmUniqueNamesTag) {
            return visitor.visitFmUniqueNamesTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class FmNumberingTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBERING(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBERING, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public DECIMAL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.DECIMAL, 0)!;
    }
    public FROM(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FROM, 0);
    }
    public numberingLevel(): NumberingLevelContext | null {
        return this.getRuleContext(0, NumberingLevelContext);
    }
    public START(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.START, 0);
    }
    public numberingStart(): NumberingStartContext | null {
        return this.getRuleContext(0, NumberingStartContext);
    }
    public DOT_WORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DOT_WORD, 0);
    }
    public NODOT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NODOT, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_fmNumberingTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterFmNumberingTag) {
             listener.enterFmNumberingTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitFmNumberingTag) {
             listener.exitFmNumberingTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitFmNumberingTag) {
            return visitor.visitFmNumberingTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class NumberingLevelContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBER, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_numberingLevel;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterNumberingLevel) {
             listener.enterNumberingLevel(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitNumberingLevel) {
             listener.exitNumberingLevel(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitNumberingLevel) {
            return visitor.visitNumberingLevel(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class NumberingStartContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBER, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_numberingStart;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterNumberingStart) {
             listener.enterNumberingStart(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitNumberingStart) {
             listener.exitNumberingStart(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitNumberingStart) {
            return visitor.visitNumberingStart(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TagNumberingWordEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public NUMBERING(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBERING, 0)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tagNumberingWordEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTagNumberingWordEntry) {
             listener.enterTagNumberingWordEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTagNumberingWordEntry) {
             listener.exitTagNumberingWordEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTagNumberingWordEntry) {
            return visitor.visitTagNumberingWordEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyTagEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public bodyTagBody(): BodyTagBodyContext {
        return this.getRuleContext(0, BodyTagBodyContext)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyTagEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyTagEntry) {
             listener.enterBodyTagEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyTagEntry) {
             listener.exitBodyTagEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyTagEntry) {
            return visitor.visitBodyTagEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyTagBodyContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public bodyPresenceTag(): BodyPresenceTagContext | null {
        return this.getRuleContext(0, BodyPresenceTagContext);
    }
    public bodyContentTag(): BodyContentTagContext | null {
        return this.getRuleContext(0, BodyContentTagContext);
    }
    public bodyPatternTag(): BodyPatternTagContext | null {
        return this.getRuleContext(0, BodyPatternTagContext);
    }
    public bodyRepeatTag(): BodyRepeatTagContext | null {
        return this.getRuleContext(0, BodyRepeatTagContext);
    }
    public bodyOrderTag(): BodyOrderTagContext | null {
        return this.getRuleContext(0, BodyOrderTagContext);
    }
    public bodyUniqueNamesTag(): BodyUniqueNamesTagContext | null {
        return this.getRuleContext(0, BodyUniqueNamesTagContext);
    }
    public bodyTocTag(): BodyTocTagContext | null {
        return this.getRuleContext(0, BodyTocTagContext);
    }
    public bodyNumberingTag(): BodyNumberingTagContext | null {
        return this.getRuleContext(0, BodyNumberingTagContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyTagBody;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyTagBody) {
             listener.enterBodyTagBody(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyTagBody) {
             listener.exitBodyTagBody(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyTagBody) {
            return visitor.visitBodyTagBody(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyPresenceTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public PRESENCE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.PRESENCE, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public REQUIRED(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.REQUIRED, 0);
    }
    public OPTIONAL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.OPTIONAL, 0);
    }
    public TEMPLATE_ONLY(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.TEMPLATE_ONLY, 0);
    }
    public CONDITIONAL_ARG(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.CONDITIONAL_ARG, 0);
    }
    public tagFreeText(): TagFreeTextContext | null {
        return this.getRuleContext(0, TagFreeTextContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyPresenceTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyPresenceTag) {
             listener.enterBodyPresenceTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyPresenceTag) {
             listener.exitBodyPresenceTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyPresenceTag) {
            return visitor.visitBodyPresenceTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyContentTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public CONTENT(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.CONTENT, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public NON_EMPTY(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NON_EMPTY, 0);
    }
    public MIN_LINES(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.MIN_LINES, 0);
    }
    public NUMBER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NUMBER, 0);
    }
    public MAX_LINES(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.MAX_LINES, 0);
    }
    public SUBHEADINGS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SUBHEADINGS, 0);
    }
    public DISALLOW(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DISALLOW, 0);
    }
    public NO_EXTRA(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NO_EXTRA, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyContentTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyContentTag) {
             listener.enterBodyContentTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyContentTag) {
             listener.exitBodyContentTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyContentTag) {
            return visitor.visitBodyContentTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyCommentTagEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LBRACK, 0)!;
    }
    public bodyCommentTag(): BodyCommentTagContext {
        return this.getRuleContext(0, BodyCommentTagContext)!;
    }
    public RBRACK(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.RBRACK, 0)!;
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyCommentTagEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyCommentTagEntry) {
             listener.enterBodyCommentTagEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyCommentTagEntry) {
             listener.exitBodyCommentTagEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyCommentTagEntry) {
            return visitor.visitBodyCommentTagEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyCommentTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public CONTENT(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.CONTENT, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public TABLE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.TABLE, 0);
    }
    public LIST(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyCommentTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyCommentTag) {
             listener.enterBodyCommentTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyCommentTag) {
             listener.exitBodyCommentTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyCommentTag) {
            return visitor.visitBodyCommentTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyPatternTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public PATTERN(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.PATTERN, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public PATTERN_QUOTE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.PATTERN_QUOTE, 0)!;
    }
    public PAT_END(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.PAT_END, 0)!;
    }
    public patternPiece(): PatternPieceContext[];
    public patternPiece(i: number): PatternPieceContext | null;
    public patternPiece(i?: number): PatternPieceContext[] | PatternPieceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(PatternPieceContext);
        }

        return this.getRuleContext(i, PatternPieceContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyPatternTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyPatternTag) {
             listener.enterBodyPatternTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyPatternTag) {
             listener.exitBodyPatternTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyPatternTag) {
            return visitor.visitBodyPatternTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class PatternPieceContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public PAT_TEXT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PAT_TEXT, 0);
    }
    public PAT_ESCAPE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PAT_ESCAPE, 0);
    }
    public PAT_LBRACE2(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PAT_LBRACE2, 0);
    }
    public PAT_RBRACE2(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PAT_RBRACE2, 0);
    }
    public PAT_PLACEHOLDER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PAT_PLACEHOLDER, 0);
    }
    public PAT_LBRACE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PAT_LBRACE, 0);
    }
    public PAT_RBRACE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.PAT_RBRACE, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_patternPiece;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterPatternPiece) {
             listener.enterPatternPiece(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitPatternPiece) {
             listener.exitPatternPiece(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitPatternPiece) {
            return visitor.visitPatternPiece(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyRepeatTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public REPEAT_RULES(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.REPEAT_RULES, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public SAME_LEVEL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.SAME_LEVEL, 0)!;
    }
    public fmBound(): FmBoundContext | null {
        return this.getRuleContext(0, FmBoundContext);
    }
    public repeatCount(): RepeatCountContext | null {
        return this.getRuleContext(0, RepeatCountContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyRepeatTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyRepeatTag) {
             listener.enterBodyRepeatTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyRepeatTag) {
             listener.exitBodyRepeatTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyRepeatTag) {
            return visitor.visitBodyRepeatTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class RepeatCountContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBER, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_repeatCount;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterRepeatCount) {
             listener.enterRepeatCount(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitRepeatCount) {
             listener.exitRepeatCount(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitRepeatCount) {
            return visitor.visitRepeatCount(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyOrderTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public ORDER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.ORDER, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public ASCENDING(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.ASCENDING, 0);
    }
    public DESCENDING(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DESCENDING, 0);
    }
    public FIRST(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FIRST, 0);
    }
    public NUMBER_WORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NUMBER_WORD, 0);
    }
    public DATE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DATE, 0);
    }
    public SEMVER(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SEMVER, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyOrderTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyOrderTag) {
             listener.enterBodyOrderTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyOrderTag) {
             listener.exitBodyOrderTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyOrderTag) {
            return visitor.visitBodyOrderTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyUniqueNamesTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public UNIQUE_HEADINGS_NAMES(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.UNIQUE_HEADINGS_NAMES, 0)!;
    }
    public COLON(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.COLON, 0);
    }
    public COMPARE_NUMBERING(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.COMPARE_NUMBERING, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyUniqueNamesTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyUniqueNamesTag) {
             listener.enterBodyUniqueNamesTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyUniqueNamesTag) {
             listener.exitBodyUniqueNamesTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyUniqueNamesTag) {
            return visitor.visitBodyUniqueNamesTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyTocTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public TOC(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.TOC, 0)!;
    }
    public COLON(): antlr.TerminalNode[];
    public COLON(i: number): antlr.TerminalNode | null;
    public COLON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.COLON);
    	} else {
    		return this.getToken(MdTemplateParser.COLON, i);
    	}
    }
    public tocLevel(): TocLevelContext | null {
        return this.getRuleContext(0, TocLevelContext);
    }
    public OMIT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.OMIT, 0);
    }
    public DEPTH(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DEPTH, 0);
    }
    public FROM(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.FROM, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyTocTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyTocTag) {
             listener.enterBodyTocTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyTocTag) {
             listener.exitBodyTocTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyTocTag) {
            return visitor.visitBodyTocTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class TocLevelContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBER(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBER, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_tocLevel;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterTocLevel) {
             listener.enterTocLevel(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitTocLevel) {
             listener.exitTocLevel(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitTocLevel) {
            return visitor.visitTocLevel(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class BodyNumberingTagContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NUMBERING(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NUMBERING, 0)!;
    }
    public COLON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.COLON, 0)!;
    }
    public SKIP_WORD(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.SKIP_WORD, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_bodyNumberingTag;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterBodyNumberingTag) {
             listener.enterBodyNumberingTag(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitBodyNumberingTag) {
             listener.exitBodyNumberingTag(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitBodyNumberingTag) {
            return visitor.visitBodyNumberingTag(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveScanEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public directiveScanLine(): DirectiveScanLineContext[];
    public directiveScanLine(i: number): DirectiveScanLineContext | null;
    public directiveScanLine(i?: number): DirectiveScanLineContext[] | DirectiveScanLineContext | null {
        if (i === undefined) {
            return this.getRuleContexts(DirectiveScanLineContext);
        }

        return this.getRuleContext(i, DirectiveScanLineContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveScanEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveScanEntry) {
             listener.enterDirectiveScanEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveScanEntry) {
             listener.exitDirectiveScanEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveScanEntry) {
            return visitor.visitDirectiveScanEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveScanLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public directiveScanItem(): DirectiveScanItemContext[];
    public directiveScanItem(i: number): DirectiveScanItemContext | null;
    public directiveScanItem(i?: number): DirectiveScanItemContext[] | DirectiveScanItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(DirectiveScanItemContext);
        }

        return this.getRuleContext(i, DirectiveScanItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveScanLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveScanLine) {
             listener.enterDirectiveScanLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveScanLine) {
             listener.exitDirectiveScanLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveScanLine) {
            return visitor.visitDirectiveScanLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveScanItemContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public SCAN_OPEN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SCAN_OPEN, 0);
    }
    public SCAN_CLOSE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SCAN_CLOSE, 0);
    }
    public SCAN_TICKS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SCAN_TICKS, 0);
    }
    public SCAN_TEXT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SCAN_TEXT, 0);
    }
    public SCAN_CHAR(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.SCAN_CHAR, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveScanItem;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveScanItem) {
             listener.enterDirectiveScanItem(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveScanItem) {
             listener.exitDirectiveScanItem(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveScanItem) {
            return visitor.visitDirectiveScanItem(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public directive(): DirectiveContext | null {
        return this.getRuleContext(0, DirectiveContext);
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public WS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.WS, 0);
    }
    public directiveProse(): DirectiveProseContext | null {
        return this.getRuleContext(0, DirectiveProseContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveEntry) {
             listener.enterDirectiveEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveEntry) {
             listener.exitDirectiveEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveEntry) {
            return visitor.visitDirectiveEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public DIR_KEYWORD(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.DIR_KEYWORD, 0)!;
    }
    public WS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.WS, 0);
    }
    public directiveArgs(): DirectiveArgsContext | null {
        return this.getRuleContext(0, DirectiveArgsContext);
    }
    public directiveHead(): DirectiveHeadContext | null {
        return this.getRuleContext(0, DirectiveHeadContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directive;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirective) {
             listener.enterDirective(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirective) {
             listener.exitDirective(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirective) {
            return visitor.visitDirective(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveHeadContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public directiveVerb(): DirectiveVerbContext | null {
        return this.getRuleContext(0, DirectiveVerbContext);
    }
    public directiveUnknown(): DirectiveUnknownContext | null {
        return this.getRuleContext(0, DirectiveUnknownContext);
    }
    public directiveSep(): DirectiveSepContext | null {
        return this.getRuleContext(0, DirectiveSepContext);
    }
    public directiveMisplaced(): DirectiveMisplacedContext | null {
        return this.getRuleContext(0, DirectiveMisplacedContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveHead;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveHead) {
             listener.enterDirectiveHead(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveHead) {
             listener.exitDirectiveHead(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveHead) {
            return visitor.visitDirectiveHead(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveMisplacedContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public directiveItem(): DirectiveItemContext {
        return this.getRuleContext(0, DirectiveItemContext)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveMisplaced;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveMisplaced) {
             listener.enterDirectiveMisplaced(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveMisplaced) {
             listener.exitDirectiveMisplaced(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveMisplaced) {
            return visitor.visitDirectiveMisplaced(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveVerbContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public DIR_DISABLE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE, 0);
    }
    public DIR_DISABLE_LINE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE_LINE, 0);
    }
    public DIR_DISABLE_NEXT_LINE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE_NEXT_LINE, 0);
    }
    public DIR_DISABLE_FILE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE_FILE, 0);
    }
    public DIR_BEGIN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_BEGIN, 0);
    }
    public WS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.WS, 0);
    }
    public DIR_END(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_END, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveVerb;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveVerb) {
             listener.enterDirectiveVerb(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveVerb) {
             listener.exitDirectiveVerb(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveVerb) {
            return visitor.visitDirectiveVerb(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveUnknownContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public DIR_WORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_WORD, 0);
    }
    public DIR_KEYWORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_KEYWORD, 0);
    }
    public DIR_BEGIN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_BEGIN, 0);
    }
    public DIR_END(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_END, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveUnknown;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveUnknown) {
             listener.enterDirectiveUnknown(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveUnknown) {
             listener.exitDirectiveUnknown(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveUnknown) {
            return visitor.visitDirectiveUnknown(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveArgsContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public directiveSep(): DirectiveSepContext[];
    public directiveSep(i: number): DirectiveSepContext | null;
    public directiveSep(i?: number): DirectiveSepContext[] | DirectiveSepContext | null {
        if (i === undefined) {
            return this.getRuleContexts(DirectiveSepContext);
        }

        return this.getRuleContext(i, DirectiveSepContext);
    }
    public directiveItem(): DirectiveItemContext[];
    public directiveItem(i: number): DirectiveItemContext | null;
    public directiveItem(i?: number): DirectiveItemContext[] | DirectiveItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(DirectiveItemContext);
        }

        return this.getRuleContext(i, DirectiveItemContext);
    }
    public directiveReason(): DirectiveReasonContext | null {
        return this.getRuleContext(0, DirectiveReasonContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveArgs;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveArgs) {
             listener.enterDirectiveArgs(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveArgs) {
             listener.exitDirectiveArgs(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveArgs) {
            return visitor.visitDirectiveArgs(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveSepContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public WS(): antlr.TerminalNode[];
    public WS(i: number): antlr.TerminalNode | null;
    public WS(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.WS);
    	} else {
    		return this.getToken(MdTemplateParser.WS, i);
    	}
    }
    public DIR_COMMA(): antlr.TerminalNode[];
    public DIR_COMMA(i: number): antlr.TerminalNode | null;
    public DIR_COMMA(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.DIR_COMMA);
    	} else {
    		return this.getToken(MdTemplateParser.DIR_COMMA, i);
    	}
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveSep;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveSep) {
             listener.enterDirectiveSep(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveSep) {
             listener.exitDirectiveSep(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveSep) {
            return visitor.visitDirectiveSep(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveItemContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public DIR_WORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_WORD, 0);
    }
    public DIR_KEYWORD(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_KEYWORD, 0);
    }
    public DIR_DISABLE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE, 0);
    }
    public DIR_DISABLE_LINE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE_LINE, 0);
    }
    public DIR_DISABLE_NEXT_LINE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE_NEXT_LINE, 0);
    }
    public DIR_DISABLE_FILE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_DISABLE_FILE, 0);
    }
    public DIR_BEGIN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_BEGIN, 0);
    }
    public DIR_END(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.DIR_END, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveItem;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveItem) {
             listener.enterDirectiveItem(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveItem) {
             listener.exitDirectiveItem(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveItem) {
            return visitor.visitDirectiveItem(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveReasonContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public DIR_REASON(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.DIR_REASON, 0)!;
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveReason;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveReason) {
             listener.enterDirectiveReason(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveReason) {
             listener.exitDirectiveReason(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveReason) {
            return visitor.visitDirectiveReason(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class DirectiveProseContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public WS(): antlr.TerminalNode[];
    public WS(i: number): antlr.TerminalNode | null;
    public WS(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.WS);
    	} else {
    		return this.getToken(MdTemplateParser.WS, i);
    	}
    }
    public DIR_COMMA(): antlr.TerminalNode[];
    public DIR_COMMA(i: number): antlr.TerminalNode | null;
    public DIR_COMMA(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.DIR_COMMA);
    	} else {
    		return this.getToken(MdTemplateParser.DIR_COMMA, i);
    	}
    }
    public DIR_REASON(): antlr.TerminalNode[];
    public DIR_REASON(i: number): antlr.TerminalNode | null;
    public DIR_REASON(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.DIR_REASON);
    	} else {
    		return this.getToken(MdTemplateParser.DIR_REASON, i);
    	}
    }
    public directiveItem(): DirectiveItemContext[];
    public directiveItem(i: number): DirectiveItemContext | null;
    public directiveItem(i?: number): DirectiveItemContext[] | DirectiveItemContext | null {
        if (i === undefined) {
            return this.getRuleContexts(DirectiveItemContext);
        }

        return this.getRuleContext(i, DirectiveItemContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_directiveProse;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterDirectiveProse) {
             listener.enterDirectiveProse(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitDirectiveProse) {
             listener.exitDirectiveProse(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitDirectiveProse) {
            return visitor.visitDirectiveProse(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class ListLineEntryContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public EOF(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.EOF, 0)!;
    }
    public listLine(): ListLineContext[];
    public listLine(i: number): ListLineContext | null;
    public listLine(i?: number): ListLineContext[] | ListLineContext | null {
        if (i === undefined) {
            return this.getRuleContexts(ListLineContext);
        }

        return this.getRuleContext(i, ListLineContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_listLineEntry;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterListLineEntry) {
             listener.enterListLineEntry(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitListLineEntry) {
             listener.exitListLineEntry(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitListLineEntry) {
            return visitor.visitListLineEntry(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class ListLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LIST_BLANK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_BLANK, 0);
    }
    public LIST_BREAK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_BREAK, 0);
    }
    public LIST_QUOTE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_QUOTE, 0);
    }
    public LIST_COMMENT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_COMMENT, 0);
    }
    public listItemLine(): ListItemLineContext | null {
        return this.getRuleContext(0, ListItemLineContext);
    }
    public listTextLine(): ListTextLineContext | null {
        return this.getRuleContext(0, ListTextLineContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_listLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterListLine) {
             listener.enterListLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitListLine) {
             listener.exitListLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitListLine) {
            return visitor.visitListLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class ListItemLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public listMarker(): ListMarkerContext {
        return this.getRuleContext(0, ListMarkerContext)!;
    }
    public LIST_SPACE(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.LIST_SPACE, 0)!;
    }
    public LINK_TASK_LAST(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_TASK_LAST, 0);
    }
    public NL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.NL, 0);
    }
    public LIST_INDENT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_INDENT, 0);
    }
    public linkPiece(): LinkPieceContext[];
    public linkPiece(i: number): LinkPieceContext | null;
    public linkPiece(i?: number): LinkPieceContext[] | LinkPieceContext | null {
        if (i === undefined) {
            return this.getRuleContexts(LinkPieceContext);
        }

        return this.getRuleContext(i, LinkPieceContext);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_listItemLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterListItemLine) {
             listener.enterListItemLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitListItemLine) {
             listener.exitListItemLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitListItemLine) {
            return visitor.visitListItemLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class ListMarkerContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LIST_BULLET(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_BULLET, 0);
    }
    public LIST_ORDINAL(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_ORDINAL, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_listMarker;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterListMarker) {
             listener.enterListMarker(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitListMarker) {
             listener.exitListMarker(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitListMarker) {
            return visitor.visitListMarker(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class LinkPieceContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public LINK_TASK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_TASK, 0);
    }
    public LINK_ESCAPE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_ESCAPE, 0);
    }
    public LINK_BACKSLASH(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_BACKSLASH, 0);
    }
    public LINK_TICKS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_TICKS, 0);
    }
    public LINK_IMAGE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_IMAGE, 0);
    }
    public LINK_HTML_A(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_HTML_A, 0);
    }
    public LINK_LBRACK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_LBRACK, 0);
    }
    public LINK_RBRACK(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_RBRACK, 0);
    }
    public LINK_LPAREN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_LPAREN, 0);
    }
    public LINK_RPAREN(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_RPAREN, 0);
    }
    public LINK_ANGLE(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_ANGLE, 0);
    }
    public LINK_GT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_GT, 0);
    }
    public LINK_BANG(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_BANG, 0);
    }
    public LINK_WS(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_WS, 0);
    }
    public LINK_TEXT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LINK_TEXT, 0);
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_linkPiece;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterLinkPiece) {
             listener.enterLinkPiece(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitLinkPiece) {
             listener.exitLinkPiece(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitLinkPiece) {
            return visitor.visitLinkPiece(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}


export class ListTextLineContext extends antlr.ParserRuleContext {
    public constructor(parent: antlr.ParserRuleContext | null, invokingState: number) {
        super(parent, invokingState);
    }
    public NL(): antlr.TerminalNode {
        return this.getToken(MdTemplateParser.NL, 0)!;
    }
    public LIST_INDENT(): antlr.TerminalNode | null {
        return this.getToken(MdTemplateParser.LIST_INDENT, 0);
    }
    public listMarker(): ListMarkerContext | null {
        return this.getRuleContext(0, ListMarkerContext);
    }
    public LIST_TEXT(): antlr.TerminalNode[];
    public LIST_TEXT(i: number): antlr.TerminalNode | null;
    public LIST_TEXT(i?: number): antlr.TerminalNode | null | antlr.TerminalNode[] {
    	if (i === undefined) {
    		return this.getTokens(MdTemplateParser.LIST_TEXT);
    	} else {
    		return this.getToken(MdTemplateParser.LIST_TEXT, i);
    	}
    }
    public override get ruleIndex(): number {
        return MdTemplateParser.RULE_listTextLine;
    }
    public override enterRule(listener: MdTemplateParserListener): void {
        if(listener.enterListTextLine) {
             listener.enterListTextLine(this);
        }
    }
    public override exitRule(listener: MdTemplateParserListener): void {
        if(listener.exitListTextLine) {
             listener.exitListTextLine(this);
        }
    }
    public override accept<Result>(visitor: MdTemplateParserVisitor<Result>): Result | null {
        if (visitor.visitListTextLine) {
            return visitor.visitListTextLine(this);
        } else {
            return visitor.visitChildren(this);
        }
    }
}
