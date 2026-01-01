"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createClassifier = createClassifier;
exports.getSemanticClassifications = getSemanticClassifications;
exports.getEncodedSemanticClassifications = getEncodedSemanticClassifications;
exports.getSyntacticClassifications = getSyntacticClassifications;
exports.getEncodedSyntacticClassifications = getEncodedSyntacticClassifications;
const ts_js_1 = require("./_namespaces/ts.js");
/** The classifier is used for syntactic highlighting in editors via the TSServer */
function createClassifier() {
    const scanner = (0, ts_js_1.createScanner)(ts_js_1.ScriptTarget.Latest, /*skipTrivia*/ false);
    function getClassificationsForLine(text, lexState, syntacticClassifierAbsent) {
        return convertClassificationsToResult(getEncodedLexicalClassifications(text, lexState, syntacticClassifierAbsent), text);
    }
    // If there is a syntactic classifier ('syntacticClassifierAbsent' is false),
    // we will be more conservative in order to avoid conflicting with the syntactic classifier.
    function getEncodedLexicalClassifications(text, lexState, syntacticClassifierAbsent) {
        let token = ts_js_1.SyntaxKind.Unknown;
        let lastNonTriviaToken = ts_js_1.SyntaxKind.Unknown;
        // Just a stack of TemplateHeads and OpenCurlyBraces, used to perform rudimentary (inexact)
        // classification on template strings. Because of the context free nature of templates,
        // the only precise way to classify a template portion would be by propagating the stack across
        // lines, just as we do with the end-of-line state. However, this is a burden for implementers,
        // and the behavior is entirely subsumed by the syntactic classifier anyway, so we instead
        // flatten any nesting when the template stack is non-empty and encode it in the end-of-line state.
        // Situations in which this fails are
        //  1) When template strings are nested across different lines:
        //          `hello ${ `world
        //          ` }`
        //
        //     Where on the second line, you will get the closing of a template,
        //     a closing curly, and a new template.
        //
        //  2) When substitution expressions have curly braces and the curly brace falls on the next line:
        //          `hello ${ () => {
        //          return "world" } } `
        //
        //     Where on the second line, you will get the 'return' keyword,
        //     a string literal, and a template end consisting of '} } `'.
        const templateStack = [];
        const { prefix, pushTemplate } = getPrefixFromLexState(lexState);
        text = prefix + text;
        const offset = prefix.length;
        if (pushTemplate) {
            templateStack.push(ts_js_1.SyntaxKind.TemplateHead);
        }
        scanner.setText(text);
        let endOfLineState = ts_js_1.EndOfLineState.None;
        const spans = [];
        // We can run into an unfortunate interaction between the lexical and syntactic classifier
        // when the user is typing something generic.  Consider the case where the user types:
        //
        //      Foo<number
        //
        // From the lexical classifier's perspective, 'number' is a keyword, and so the word will
        // be classified as such.  However, from the syntactic classifier's tree-based perspective
        // this is simply an expression with the identifier 'number' on the RHS of the less than
        // token.  So the classification will go back to being an identifier.  The moment the user
        // types again, number will become a keyword, then an identifier, etc. etc.
        //
        // To try to avoid this problem, we avoid classifying contextual keywords as keywords
        // when the user is potentially typing something generic.  We just can't do a good enough
        // job at the lexical level, and so well leave it up to the syntactic classifier to make
        // the determination.
        //
        // In order to determine if the user is potentially typing something generic, we use a
        // weak heuristic where we track < and > tokens.  It's a weak heuristic, but should
        // work well enough in practice.
        let angleBracketStack = 0;
        do {
            token = scanner.scan();
            if (!(0, ts_js_1.isTrivia)(token)) {
                handleToken();
                lastNonTriviaToken = token;
            }
            const end = scanner.getTokenEnd();
            pushEncodedClassification(scanner.getTokenStart(), end, offset, classFromKind(token), spans);
            if (end >= text.length) {
                const end = getNewEndOfLineState(scanner, token, (0, ts_js_1.lastOrUndefined)(templateStack));
                if (end !== undefined) {
                    endOfLineState = end;
                }
            }
        } while (token !== ts_js_1.SyntaxKind.EndOfFileToken);
        function handleToken() {
            switch (token) {
                case ts_js_1.SyntaxKind.SlashToken:
                case ts_js_1.SyntaxKind.SlashEqualsToken:
                    if (!noRegexTable[lastNonTriviaToken] && scanner.reScanSlashToken() === ts_js_1.SyntaxKind.RegularExpressionLiteral) {
                        token = ts_js_1.SyntaxKind.RegularExpressionLiteral;
                    }
                    break;
                case ts_js_1.SyntaxKind.LessThanToken:
                    if (lastNonTriviaToken === ts_js_1.SyntaxKind.Identifier) {
                        // Could be the start of something generic.  Keep track of that by bumping
                        // up the current count of generic contexts we may be in.
                        angleBracketStack++;
                    }
                    break;
                case ts_js_1.SyntaxKind.GreaterThanToken:
                    if (angleBracketStack > 0) {
                        // If we think we're currently in something generic, then mark that that
                        // generic entity is complete.
                        angleBracketStack--;
                    }
                    break;
                case ts_js_1.SyntaxKind.AnyKeyword:
                case ts_js_1.SyntaxKind.StringKeyword:
                case ts_js_1.SyntaxKind.NumberKeyword:
                case ts_js_1.SyntaxKind.BooleanKeyword:
                case ts_js_1.SyntaxKind.SymbolKeyword:
                    if (angleBracketStack > 0 && !syntacticClassifierAbsent) {
                        // If it looks like we're could be in something generic, don't classify this
                        // as a keyword.  We may just get overwritten by the syntactic classifier,
                        // causing a noisy experience for the user.
                        token = ts_js_1.SyntaxKind.Identifier;
                    }
                    break;
                case ts_js_1.SyntaxKind.TemplateHead:
                    templateStack.push(token);
                    break;
                case ts_js_1.SyntaxKind.OpenBraceToken:
                    // If we don't have anything on the template stack,
                    // then we aren't trying to keep track of a previously scanned template head.
                    if (templateStack.length > 0) {
                        templateStack.push(token);
                    }
                    break;
                case ts_js_1.SyntaxKind.CloseBraceToken:
                    // If we don't have anything on the template stack,
                    // then we aren't trying to keep track of a previously scanned template head.
                    if (templateStack.length > 0) {
                        const lastTemplateStackToken = (0, ts_js_1.lastOrUndefined)(templateStack);
                        if (lastTemplateStackToken === ts_js_1.SyntaxKind.TemplateHead) {
                            token = scanner.reScanTemplateToken(/*isTaggedTemplate*/ false);
                            // Only pop on a TemplateTail; a TemplateMiddle indicates there is more for us.
                            if (token === ts_js_1.SyntaxKind.TemplateTail) {
                                templateStack.pop();
                            }
                            else {
                                ts_js_1.Debug.assertEqual(token, ts_js_1.SyntaxKind.TemplateMiddle, "Should have been a template middle.");
                            }
                        }
                        else {
                            ts_js_1.Debug.assertEqual(lastTemplateStackToken, ts_js_1.SyntaxKind.OpenBraceToken, "Should have been an open brace");
                            templateStack.pop();
                        }
                    }
                    break;
                default:
                    if (!(0, ts_js_1.isKeyword)(token)) {
                        break;
                    }
                    if (lastNonTriviaToken === ts_js_1.SyntaxKind.DotToken) {
                        token = ts_js_1.SyntaxKind.Identifier;
                    }
                    else if ((0, ts_js_1.isKeyword)(lastNonTriviaToken) && (0, ts_js_1.isKeyword)(token) && !canFollow(lastNonTriviaToken, token)) {
                        // We have two keywords in a row.  Only treat the second as a keyword if
                        // it's a sequence that could legally occur in the language.  Otherwise
                        // treat it as an identifier.  This way, if someone writes "private var"
                        // we recognize that 'var' is actually an identifier here.
                        token = ts_js_1.SyntaxKind.Identifier;
                    }
            }
        }
        return { endOfLineState, spans };
    }
    return { getClassificationsForLine, getEncodedLexicalClassifications };
}
/// We do not have a full parser support to know when we should parse a regex or not
/// If we consider every slash token to be a regex, we could be missing cases like "1/2/3", where
/// we have a series of divide operator. this list allows us to be more accurate by ruling out
/// locations where a regexp cannot exist.
const noRegexTable = (0, ts_js_1.arrayToNumericMap)([
    ts_js_1.SyntaxKind.Identifier,
    ts_js_1.SyntaxKind.StringLiteral,
    ts_js_1.SyntaxKind.NumericLiteral,
    ts_js_1.SyntaxKind.BigIntLiteral,
    ts_js_1.SyntaxKind.RegularExpressionLiteral,
    ts_js_1.SyntaxKind.ThisKeyword,
    ts_js_1.SyntaxKind.PlusPlusToken,
    ts_js_1.SyntaxKind.MinusMinusToken,
    ts_js_1.SyntaxKind.CloseParenToken,
    ts_js_1.SyntaxKind.CloseBracketToken,
    ts_js_1.SyntaxKind.CloseBraceToken,
    ts_js_1.SyntaxKind.TrueKeyword,
    ts_js_1.SyntaxKind.FalseKeyword,
], token => token, () => true);
function getNewEndOfLineState(scanner, token, lastOnTemplateStack) {
    switch (token) {
        case ts_js_1.SyntaxKind.StringLiteral: {
            // Check to see if we finished up on a multiline string literal.
            if (!scanner.isUnterminated())
                return undefined;
            const tokenText = scanner.getTokenText();
            const lastCharIndex = tokenText.length - 1;
            let numBackslashes = 0;
            while (tokenText.charCodeAt(lastCharIndex - numBackslashes) === ts_js_1.CharacterCodes.backslash) {
                numBackslashes++;
            }
            // If we have an odd number of backslashes, then the multiline string is unclosed
            if ((numBackslashes & 1) === 0)
                return undefined;
            return tokenText.charCodeAt(0) === ts_js_1.CharacterCodes.doubleQuote ? ts_js_1.EndOfLineState.InDoubleQuoteStringLiteral : ts_js_1.EndOfLineState.InSingleQuoteStringLiteral;
        }
        case ts_js_1.SyntaxKind.MultiLineCommentTrivia:
            // Check to see if the multiline comment was unclosed.
            return scanner.isUnterminated() ? ts_js_1.EndOfLineState.InMultiLineCommentTrivia : undefined;
        default:
            if ((0, ts_js_1.isTemplateLiteralKind)(token)) {
                if (!scanner.isUnterminated()) {
                    return undefined;
                }
                switch (token) {
                    case ts_js_1.SyntaxKind.TemplateTail:
                        return ts_js_1.EndOfLineState.InTemplateMiddleOrTail;
                    case ts_js_1.SyntaxKind.NoSubstitutionTemplateLiteral:
                        return ts_js_1.EndOfLineState.InTemplateHeadOrNoSubstitutionTemplate;
                    default:
                        return ts_js_1.Debug.fail("Only 'NoSubstitutionTemplateLiteral's and 'TemplateTail's can be unterminated; got SyntaxKind #" + token);
                }
            }
            return lastOnTemplateStack === ts_js_1.SyntaxKind.TemplateHead ? ts_js_1.EndOfLineState.InTemplateSubstitutionPosition : undefined;
    }
}
function pushEncodedClassification(start, end, offset, classification, result) {
    if (classification === ts_js_1.ClassificationType.whiteSpace) {
        // Don't bother with whitespace classifications.  They're not needed.
        return;
    }
    if (start === 0 && offset > 0) {
        // We're classifying the first token, and this was a case where we prepended text.
        // We should consider the start of this token to be at the start of the original text.
        start += offset;
    }
    const length = end - start;
    if (length > 0) {
        // All our tokens are in relation to the augmented text.  Move them back to be
        // relative to the original text.
        result.push(start - offset, length, classification);
    }
}
function convertClassificationsToResult(classifications, text) {
    const entries = [];
    const dense = classifications.spans;
    let lastEnd = 0;
    for (let i = 0; i < dense.length; i += 3) {
        const start = dense[i];
        const length = dense[i + 1];
        const type = dense[i + 2];
        // Make a whitespace entry between the last item and this one.
        if (lastEnd >= 0) {
            const whitespaceLength = start - lastEnd;
            if (whitespaceLength > 0) {
                entries.push({ length: whitespaceLength, classification: ts_js_1.TokenClass.Whitespace });
            }
        }
        entries.push({ length, classification: convertClassification(type) });
        lastEnd = start + length;
    }
    const whitespaceLength = text.length - lastEnd;
    if (whitespaceLength > 0) {
        entries.push({ length: whitespaceLength, classification: ts_js_1.TokenClass.Whitespace });
    }
    return { entries, finalLexState: classifications.endOfLineState };
}
function convertClassification(type) {
    switch (type) {
        case ts_js_1.ClassificationType.comment:
            return ts_js_1.TokenClass.Comment;
        case ts_js_1.ClassificationType.keyword:
            return ts_js_1.TokenClass.Keyword;
        case ts_js_1.ClassificationType.numericLiteral:
            return ts_js_1.TokenClass.NumberLiteral;
        case ts_js_1.ClassificationType.bigintLiteral:
            return ts_js_1.TokenClass.BigIntLiteral;
        case ts_js_1.ClassificationType.operator:
            return ts_js_1.TokenClass.Operator;
        case ts_js_1.ClassificationType.stringLiteral:
            return ts_js_1.TokenClass.StringLiteral;
        case ts_js_1.ClassificationType.whiteSpace:
            return ts_js_1.TokenClass.Whitespace;
        case ts_js_1.ClassificationType.punctuation:
            return ts_js_1.TokenClass.Punctuation;
        case ts_js_1.ClassificationType.identifier:
        case ts_js_1.ClassificationType.className:
        case ts_js_1.ClassificationType.enumName:
        case ts_js_1.ClassificationType.interfaceName:
        case ts_js_1.ClassificationType.moduleName:
        case ts_js_1.ClassificationType.typeParameterName:
        case ts_js_1.ClassificationType.typeAliasName:
        case ts_js_1.ClassificationType.text:
        case ts_js_1.ClassificationType.parameterName:
            return ts_js_1.TokenClass.Identifier;
        default:
            return undefined; // TODO: GH#18217 Debug.assertNever(type);
    }
}
/** Returns true if 'keyword2' can legally follow 'keyword1' in any language construct. */
function canFollow(keyword1, keyword2) {
    if (!(0, ts_js_1.isAccessibilityModifier)(keyword1)) {
        // Assume any other keyword combination is legal.
        // This can be refined in the future if there are more cases we want the classifier to be better at.
        return true;
    }
    switch (keyword2) {
        case ts_js_1.SyntaxKind.GetKeyword:
        case ts_js_1.SyntaxKind.SetKeyword:
        case ts_js_1.SyntaxKind.ConstructorKeyword:
        case ts_js_1.SyntaxKind.StaticKeyword:
        case ts_js_1.SyntaxKind.AccessorKeyword:
            return true; // Allow things like "public get", "public constructor" and "public static".
        default:
            return false; // Any other keyword following "public" is actually an identifier, not a real keyword.
    }
}
function getPrefixFromLexState(lexState) {
    // If we're in a string literal, then prepend: "\
    // (and a newline).  That way when we lex we'll think we're still in a string literal.
    //
    // If we're in a multiline comment, then prepend: /*
    // (and a newline).  That way when we lex we'll think we're still in a multiline comment.
    switch (lexState) {
        case ts_js_1.EndOfLineState.InDoubleQuoteStringLiteral:
            return { prefix: '"\\\n' };
        case ts_js_1.EndOfLineState.InSingleQuoteStringLiteral:
            return { prefix: "'\\\n" };
        case ts_js_1.EndOfLineState.InMultiLineCommentTrivia:
            return { prefix: "/*\n" };
        case ts_js_1.EndOfLineState.InTemplateHeadOrNoSubstitutionTemplate:
            return { prefix: "`\n" };
        case ts_js_1.EndOfLineState.InTemplateMiddleOrTail:
            return { prefix: "}\n", pushTemplate: true };
        case ts_js_1.EndOfLineState.InTemplateSubstitutionPosition:
            return { prefix: "", pushTemplate: true };
        case ts_js_1.EndOfLineState.None:
            return { prefix: "" };
        default:
            return ts_js_1.Debug.assertNever(lexState);
    }
}
function isBinaryExpressionOperatorToken(token) {
    switch (token) {
        case ts_js_1.SyntaxKind.AsteriskToken:
        case ts_js_1.SyntaxKind.SlashToken:
        case ts_js_1.SyntaxKind.PercentToken:
        case ts_js_1.SyntaxKind.PlusToken:
        case ts_js_1.SyntaxKind.MinusToken:
        case ts_js_1.SyntaxKind.LessThanLessThanToken:
        case ts_js_1.SyntaxKind.GreaterThanGreaterThanToken:
        case ts_js_1.SyntaxKind.GreaterThanGreaterThanGreaterThanToken:
        case ts_js_1.SyntaxKind.LessThanToken:
        case ts_js_1.SyntaxKind.GreaterThanToken:
        case ts_js_1.SyntaxKind.LessThanEqualsToken:
        case ts_js_1.SyntaxKind.GreaterThanEqualsToken:
        case ts_js_1.SyntaxKind.InstanceOfKeyword:
        case ts_js_1.SyntaxKind.InKeyword:
        case ts_js_1.SyntaxKind.AsKeyword:
        case ts_js_1.SyntaxKind.SatisfiesKeyword:
        case ts_js_1.SyntaxKind.EqualsEqualsToken:
        case ts_js_1.SyntaxKind.ExclamationEqualsToken:
        case ts_js_1.SyntaxKind.EqualsEqualsEqualsToken:
        case ts_js_1.SyntaxKind.ExclamationEqualsEqualsToken:
        case ts_js_1.SyntaxKind.AmpersandToken:
        case ts_js_1.SyntaxKind.CaretToken:
        case ts_js_1.SyntaxKind.BarToken:
        case ts_js_1.SyntaxKind.AmpersandAmpersandToken:
        case ts_js_1.SyntaxKind.BarBarToken:
        case ts_js_1.SyntaxKind.BarEqualsToken:
        case ts_js_1.SyntaxKind.AmpersandEqualsToken:
        case ts_js_1.SyntaxKind.CaretEqualsToken:
        case ts_js_1.SyntaxKind.LessThanLessThanEqualsToken:
        case ts_js_1.SyntaxKind.GreaterThanGreaterThanEqualsToken:
        case ts_js_1.SyntaxKind.GreaterThanGreaterThanGreaterThanEqualsToken:
        case ts_js_1.SyntaxKind.PlusEqualsToken:
        case ts_js_1.SyntaxKind.MinusEqualsToken:
        case ts_js_1.SyntaxKind.AsteriskEqualsToken:
        case ts_js_1.SyntaxKind.SlashEqualsToken:
        case ts_js_1.SyntaxKind.PercentEqualsToken:
        case ts_js_1.SyntaxKind.EqualsToken:
        case ts_js_1.SyntaxKind.CommaToken:
        case ts_js_1.SyntaxKind.QuestionQuestionToken:
        case ts_js_1.SyntaxKind.BarBarEqualsToken:
        case ts_js_1.SyntaxKind.AmpersandAmpersandEqualsToken:
        case ts_js_1.SyntaxKind.QuestionQuestionEqualsToken:
            return true;
        default:
            return false;
    }
}
function isPrefixUnaryExpressionOperatorToken(token) {
    switch (token) {
        case ts_js_1.SyntaxKind.PlusToken:
        case ts_js_1.SyntaxKind.MinusToken:
        case ts_js_1.SyntaxKind.TildeToken:
        case ts_js_1.SyntaxKind.ExclamationToken:
        case ts_js_1.SyntaxKind.PlusPlusToken:
        case ts_js_1.SyntaxKind.MinusMinusToken:
            return true;
        default:
            return false;
    }
}
function classFromKind(token) {
    if ((0, ts_js_1.isKeyword)(token)) {
        return ts_js_1.ClassificationType.keyword;
    }
    else if (isBinaryExpressionOperatorToken(token) || isPrefixUnaryExpressionOperatorToken(token)) {
        return ts_js_1.ClassificationType.operator;
    }
    else if (token >= ts_js_1.SyntaxKind.FirstPunctuation && token <= ts_js_1.SyntaxKind.LastPunctuation) {
        return ts_js_1.ClassificationType.punctuation;
    }
    switch (token) {
        case ts_js_1.SyntaxKind.NumericLiteral:
            return ts_js_1.ClassificationType.numericLiteral;
        case ts_js_1.SyntaxKind.BigIntLiteral:
            return ts_js_1.ClassificationType.bigintLiteral;
        case ts_js_1.SyntaxKind.StringLiteral:
            return ts_js_1.ClassificationType.stringLiteral;
        case ts_js_1.SyntaxKind.RegularExpressionLiteral:
            return ts_js_1.ClassificationType.regularExpressionLiteral;
        case ts_js_1.SyntaxKind.ConflictMarkerTrivia:
        case ts_js_1.SyntaxKind.MultiLineCommentTrivia:
        case ts_js_1.SyntaxKind.SingleLineCommentTrivia:
            return ts_js_1.ClassificationType.comment;
        case ts_js_1.SyntaxKind.WhitespaceTrivia:
        case ts_js_1.SyntaxKind.NewLineTrivia:
            return ts_js_1.ClassificationType.whiteSpace;
        case ts_js_1.SyntaxKind.Identifier:
        default:
            if ((0, ts_js_1.isTemplateLiteralKind)(token)) {
                return ts_js_1.ClassificationType.stringLiteral;
            }
            return ts_js_1.ClassificationType.identifier;
    }
}
/** @internal */
function getSemanticClassifications(typeChecker, cancellationToken, sourceFile, classifiableNames, span) {
    return convertClassificationsToSpans(getEncodedSemanticClassifications(typeChecker, cancellationToken, sourceFile, classifiableNames, span));
}
function checkForClassificationCancellation(cancellationToken, kind) {
    // We don't want to actually call back into our host on every node to find out if we've
    // been canceled.  That would be an enormous amount of chattyness, along with the all
    // the overhead of marshalling the data to/from the host.  So instead we pick a few
    // reasonable node kinds to bother checking on.  These node kinds represent high level
    // constructs that we would expect to see commonly, but just at a far less frequent
    // interval.
    //
    // For example, in checker.ts (around 750k) we only have around 600 of these constructs.
    // That means we're calling back into the host around every 1.2k of the file we process.
    // Lib.d.ts has similar numbers.
    switch (kind) {
        case ts_js_1.SyntaxKind.ModuleDeclaration:
        case ts_js_1.SyntaxKind.ClassDeclaration:
        case ts_js_1.SyntaxKind.InterfaceDeclaration:
        case ts_js_1.SyntaxKind.FunctionDeclaration:
        case ts_js_1.SyntaxKind.ClassExpression:
        case ts_js_1.SyntaxKind.FunctionExpression:
        case ts_js_1.SyntaxKind.ArrowFunction:
            cancellationToken.throwIfCancellationRequested();
    }
}
/** @internal */
function getEncodedSemanticClassifications(typeChecker, cancellationToken, sourceFile, classifiableNames, span) {
    const spans = [];
    sourceFile.forEachChild(function cb(node) {
        // Only walk into nodes that intersect the requested span.
        if (!node || !(0, ts_js_1.textSpanIntersectsWith)(span, node.pos, node.getFullWidth())) {
            return;
        }
        checkForClassificationCancellation(cancellationToken, node.kind);
        // Only bother calling into the typechecker if this is an identifier that
        // could possibly resolve to a type name.  This makes classification run
        // in a third of the time it would normally take.
        if ((0, ts_js_1.isIdentifier)(node) && !(0, ts_js_1.nodeIsMissing)(node) && classifiableNames.has(node.escapedText)) {
            const symbol = typeChecker.getSymbolAtLocation(node);
            const type = symbol && classifySymbol(symbol, (0, ts_js_1.getMeaningFromLocation)(node), typeChecker);
            if (type) {
                pushClassification(node.getStart(sourceFile), node.getEnd(), type);
            }
        }
        node.forEachChild(cb);
    });
    return { spans, endOfLineState: ts_js_1.EndOfLineState.None };
    function pushClassification(start, end, type) {
        const length = end - start;
        ts_js_1.Debug.assert(length > 0, `Classification had non-positive length of ${length}`);
        spans.push(start);
        spans.push(length);
        spans.push(type);
    }
}
function classifySymbol(symbol, meaningAtPosition, checker) {
    const flags = symbol.getFlags();
    if ((flags & ts_js_1.SymbolFlags.Classifiable) === ts_js_1.SymbolFlags.None) {
        return undefined;
    }
    else if (flags & ts_js_1.SymbolFlags.Class) {
        return ts_js_1.ClassificationType.className;
    }
    else if (flags & ts_js_1.SymbolFlags.Enum) {
        return ts_js_1.ClassificationType.enumName;
    }
    else if (flags & ts_js_1.SymbolFlags.TypeAlias) {
        return ts_js_1.ClassificationType.typeAliasName;
    }
    else if (flags & ts_js_1.SymbolFlags.Module) {
        // Only classify a module as such if
        //  - It appears in a namespace context.
        //  - There exists a module declaration which actually impacts the value side.
        return meaningAtPosition & ts_js_1.SemanticMeaning.Namespace || meaningAtPosition & ts_js_1.SemanticMeaning.Value && hasValueSideModule(symbol) ? ts_js_1.ClassificationType.moduleName : undefined;
    }
    else if (flags & ts_js_1.SymbolFlags.Alias) {
        return classifySymbol(checker.getAliasedSymbol(symbol), meaningAtPosition, checker);
    }
    else if (meaningAtPosition & ts_js_1.SemanticMeaning.Type) {
        return flags & ts_js_1.SymbolFlags.Interface ? ts_js_1.ClassificationType.interfaceName : flags & ts_js_1.SymbolFlags.TypeParameter ? ts_js_1.ClassificationType.typeParameterName : undefined;
    }
    else {
        return undefined;
    }
}
/** Returns true if there exists a module that introduces entities on the value side. */
function hasValueSideModule(symbol) {
    return (0, ts_js_1.some)(symbol.declarations, declaration => (0, ts_js_1.isModuleDeclaration)(declaration) && (0, ts_js_1.getModuleInstanceState)(declaration) === ts_js_1.ModuleInstanceState.Instantiated);
}
function getClassificationTypeName(type) {
    switch (type) {
        case ts_js_1.ClassificationType.comment:
            return ts_js_1.ClassificationTypeNames.comment;
        case ts_js_1.ClassificationType.identifier:
            return ts_js_1.ClassificationTypeNames.identifier;
        case ts_js_1.ClassificationType.keyword:
            return ts_js_1.ClassificationTypeNames.keyword;
        case ts_js_1.ClassificationType.numericLiteral:
            return ts_js_1.ClassificationTypeNames.numericLiteral;
        case ts_js_1.ClassificationType.bigintLiteral:
            return ts_js_1.ClassificationTypeNames.bigintLiteral;
        case ts_js_1.ClassificationType.operator:
            return ts_js_1.ClassificationTypeNames.operator;
        case ts_js_1.ClassificationType.stringLiteral:
            return ts_js_1.ClassificationTypeNames.stringLiteral;
        case ts_js_1.ClassificationType.whiteSpace:
            return ts_js_1.ClassificationTypeNames.whiteSpace;
        case ts_js_1.ClassificationType.text:
            return ts_js_1.ClassificationTypeNames.text;
        case ts_js_1.ClassificationType.punctuation:
            return ts_js_1.ClassificationTypeNames.punctuation;
        case ts_js_1.ClassificationType.className:
            return ts_js_1.ClassificationTypeNames.className;
        case ts_js_1.ClassificationType.enumName:
            return ts_js_1.ClassificationTypeNames.enumName;
        case ts_js_1.ClassificationType.interfaceName:
            return ts_js_1.ClassificationTypeNames.interfaceName;
        case ts_js_1.ClassificationType.moduleName:
            return ts_js_1.ClassificationTypeNames.moduleName;
        case ts_js_1.ClassificationType.typeParameterName:
            return ts_js_1.ClassificationTypeNames.typeParameterName;
        case ts_js_1.ClassificationType.typeAliasName:
            return ts_js_1.ClassificationTypeNames.typeAliasName;
        case ts_js_1.ClassificationType.parameterName:
            return ts_js_1.ClassificationTypeNames.parameterName;
        case ts_js_1.ClassificationType.docCommentTagName:
            return ts_js_1.ClassificationTypeNames.docCommentTagName;
        case ts_js_1.ClassificationType.jsxOpenTagName:
            return ts_js_1.ClassificationTypeNames.jsxOpenTagName;
        case ts_js_1.ClassificationType.jsxCloseTagName:
            return ts_js_1.ClassificationTypeNames.jsxCloseTagName;
        case ts_js_1.ClassificationType.jsxSelfClosingTagName:
            return ts_js_1.ClassificationTypeNames.jsxSelfClosingTagName;
        case ts_js_1.ClassificationType.jsxAttribute:
            return ts_js_1.ClassificationTypeNames.jsxAttribute;
        case ts_js_1.ClassificationType.jsxText:
            return ts_js_1.ClassificationTypeNames.jsxText;
        case ts_js_1.ClassificationType.jsxAttributeStringLiteralValue:
            return ts_js_1.ClassificationTypeNames.jsxAttributeStringLiteralValue;
        default:
            return undefined; // TODO: GH#18217 Debug.assertNever(type);
    }
}
function convertClassificationsToSpans(classifications) {
    ts_js_1.Debug.assert(classifications.spans.length % 3 === 0);
    const dense = classifications.spans;
    const result = [];
    for (let i = 0; i < dense.length; i += 3) {
        result.push({
            textSpan: (0, ts_js_1.createTextSpan)(dense[i], dense[i + 1]),
            classificationType: getClassificationTypeName(dense[i + 2]),
        });
    }
    return result;
}
/** @internal */
function getSyntacticClassifications(cancellationToken, sourceFile, span) {
    return convertClassificationsToSpans(getEncodedSyntacticClassifications(cancellationToken, sourceFile, span));
}
/** @internal */
function getEncodedSyntacticClassifications(cancellationToken, sourceFile, span) {
    const spanStart = span.start;
    const spanLength = span.length;
    // Make a scanner we can get trivia from.
    const triviaScanner = (0, ts_js_1.createScanner)(ts_js_1.ScriptTarget.Latest, /*skipTrivia*/ false, sourceFile.languageVariant, sourceFile.text);
    const mergeConflictScanner = (0, ts_js_1.createScanner)(ts_js_1.ScriptTarget.Latest, /*skipTrivia*/ false, sourceFile.languageVariant, sourceFile.text);
    const result = [];
    processElement(sourceFile);
    return { spans: result, endOfLineState: ts_js_1.EndOfLineState.None };
    function pushClassification(start, length, type) {
        result.push(start);
        result.push(length);
        result.push(type);
    }
    function classifyLeadingTriviaAndGetTokenStart(token) {
        triviaScanner.resetTokenState(token.pos);
        while (true) {
            const start = triviaScanner.getTokenEnd();
            // only bother scanning if we have something that could be trivia.
            if (!(0, ts_js_1.couldStartTrivia)(sourceFile.text, start)) {
                return start;
            }
            const kind = triviaScanner.scan();
            const end = triviaScanner.getTokenEnd();
            const width = end - start;
            // The moment we get something that isn't trivia, then stop processing.
            if (!(0, ts_js_1.isTrivia)(kind)) {
                return start;
            }
            switch (kind) {
                case ts_js_1.SyntaxKind.NewLineTrivia:
                case ts_js_1.SyntaxKind.WhitespaceTrivia:
                    // Don't bother with newlines/whitespace.
                    continue;
                case ts_js_1.SyntaxKind.SingleLineCommentTrivia:
                case ts_js_1.SyntaxKind.MultiLineCommentTrivia:
                    // Only bother with the trivia if it at least intersects the span of interest.
                    classifyComment(token, kind, start, width);
                    // Classifying a comment might cause us to reuse the trivia scanner
                    // (because of jsdoc comments).  So after we classify the comment make
                    // sure we set the scanner position back to where it needs to be.
                    triviaScanner.resetTokenState(end);
                    continue;
                case ts_js_1.SyntaxKind.ConflictMarkerTrivia:
                    const text = sourceFile.text;
                    const ch = text.charCodeAt(start);
                    // for the <<<<<<< and >>>>>>> markers, we just add them in as comments
                    // in the classification stream.
                    if (ch === ts_js_1.CharacterCodes.lessThan || ch === ts_js_1.CharacterCodes.greaterThan) {
                        pushClassification(start, width, ts_js_1.ClassificationType.comment);
                        continue;
                    }
                    // for the ||||||| and ======== markers, add a comment for the first line,
                    // and then lex all subsequent lines up until the end of the conflict marker.
                    ts_js_1.Debug.assert(ch === ts_js_1.CharacterCodes.bar || ch === ts_js_1.CharacterCodes.equals);
                    classifyDisabledMergeCode(text, start, end);
                    break;
                case ts_js_1.SyntaxKind.ShebangTrivia:
                    // TODO: Maybe we should classify these.
                    break;
                default:
                    ts_js_1.Debug.assertNever(kind);
            }
        }
    }
    function classifyComment(token, kind, start, width) {
        if (kind === ts_js_1.SyntaxKind.MultiLineCommentTrivia) {
            // See if this is a doc comment.  If so, we'll classify certain portions of it
            // specially.
            const docCommentAndDiagnostics = (0, ts_js_1.parseIsolatedJSDocComment)(sourceFile.text, start, width);
            if (docCommentAndDiagnostics && docCommentAndDiagnostics.jsDoc) {
                // TODO: This should be predicated on `token["kind"]` being compatible with `HasJSDoc["kind"]`
                (0, ts_js_1.setParent)(docCommentAndDiagnostics.jsDoc, token);
                classifyJSDocComment(docCommentAndDiagnostics.jsDoc);
                return;
            }
        }
        else if (kind === ts_js_1.SyntaxKind.SingleLineCommentTrivia) {
            if (tryClassifyTripleSlashComment(start, width)) {
                return;
            }
        }
        // Simple comment.  Just add as is.
        pushCommentRange(start, width);
    }
    function pushCommentRange(start, width) {
        pushClassification(start, width, ts_js_1.ClassificationType.comment);
    }
    function classifyJSDocComment(docComment) {
        let pos = docComment.pos;
        if (docComment.tags) {
            for (const tag of docComment.tags) {
                // As we walk through each tag, classify the portion of text from the end of
                // the last tag (or the start of the entire doc comment) as 'comment'.
                if (tag.pos !== pos) {
                    pushCommentRange(pos, tag.pos - pos);
                }
                pushClassification(tag.pos, 1, ts_js_1.ClassificationType.punctuation); // "@"
                pushClassification(tag.tagName.pos, tag.tagName.end - tag.tagName.pos, ts_js_1.ClassificationType.docCommentTagName); // e.g. "param"
                pos = tag.tagName.end;
                let commentStart = tag.tagName.end;
                switch (tag.kind) {
                    case ts_js_1.SyntaxKind.JSDocParameterTag:
                        const param = tag;
                        processJSDocParameterTag(param);
                        commentStart = param.isNameFirst && param.typeExpression?.end || param.name.end;
                        break;
                    case ts_js_1.SyntaxKind.JSDocPropertyTag:
                        const prop = tag;
                        commentStart = prop.isNameFirst && prop.typeExpression?.end || prop.name.end;
                        break;
                    case ts_js_1.SyntaxKind.JSDocTemplateTag:
                        processJSDocTemplateTag(tag);
                        pos = tag.end;
                        commentStart = tag.typeParameters.end;
                        break;
                    case ts_js_1.SyntaxKind.JSDocTypedefTag:
                        const type = tag;
                        commentStart = type.typeExpression?.kind === ts_js_1.SyntaxKind.JSDocTypeExpression && type.fullName?.end || type.typeExpression?.end || commentStart;
                        break;
                    case ts_js_1.SyntaxKind.JSDocCallbackTag:
                        commentStart = tag.typeExpression.end;
                        break;
                    case ts_js_1.SyntaxKind.JSDocTypeTag:
                        processElement(tag.typeExpression);
                        pos = tag.end;
                        commentStart = tag.typeExpression.end;
                        break;
                    case ts_js_1.SyntaxKind.JSDocThisTag:
                    case ts_js_1.SyntaxKind.JSDocEnumTag:
                        commentStart = tag.typeExpression.end;
                        break;
                    case ts_js_1.SyntaxKind.JSDocReturnTag:
                        processElement(tag.typeExpression);
                        pos = tag.end;
                        commentStart = tag.typeExpression?.end || commentStart;
                        break;
                    case ts_js_1.SyntaxKind.JSDocSeeTag:
                        commentStart = tag.name?.end || commentStart;
                        break;
                    case ts_js_1.SyntaxKind.JSDocAugmentsTag:
                    case ts_js_1.SyntaxKind.JSDocImplementsTag:
                        commentStart = tag.class.end;
                        break;
                    case ts_js_1.SyntaxKind.JSDocThrowsTag:
                        processElement(tag.typeExpression);
                        pos = tag.end;
                        commentStart = tag.typeExpression?.end || commentStart;
                        break;
                }
                if (typeof tag.comment === "object") {
                    pushCommentRange(tag.comment.pos, tag.comment.end - tag.comment.pos);
                }
                else if (typeof tag.comment === "string") {
                    pushCommentRange(commentStart, tag.end - commentStart);
                }
            }
        }
        if (pos !== docComment.end) {
            pushCommentRange(pos, docComment.end - pos);
        }
        return;
        function processJSDocParameterTag(tag) {
            if (tag.isNameFirst) {
                pushCommentRange(pos, tag.name.pos - pos);
                pushClassification(tag.name.pos, tag.name.end - tag.name.pos, ts_js_1.ClassificationType.parameterName);
                pos = tag.name.end;
            }
            if (tag.typeExpression) {
                pushCommentRange(pos, tag.typeExpression.pos - pos);
                processElement(tag.typeExpression);
                pos = tag.typeExpression.end;
            }
            if (!tag.isNameFirst) {
                pushCommentRange(pos, tag.name.pos - pos);
                pushClassification(tag.name.pos, tag.name.end - tag.name.pos, ts_js_1.ClassificationType.parameterName);
                pos = tag.name.end;
            }
        }
    }
    function tryClassifyTripleSlashComment(start, width) {
        const tripleSlashXMLCommentRegEx = /^(\/\/\/\s*)(<)(?:(\S+)((?:[^/]|\/[^>])*)(\/>)?)?/m;
        // Require a leading whitespace character (the parser already does) to prevent terrible backtracking performance
        const attributeRegex = /(\s)(\S+)(\s*)(=)(\s*)('[^']+'|"[^"]+")/g;
        const text = sourceFile.text.substr(start, width);
        const match = tripleSlashXMLCommentRegEx.exec(text);
        if (!match) {
            return false;
        }
        // Limiting classification to exactly the elements and attributes
        // defined in `ts.commentPragmas` would be excessive, but we can avoid
        // some obvious false positives (e.g. in XML-like doc comments) by
        // checking the element name.
        // eslint-disable-next-line local/no-in-operator
        if (!match[3] || !(match[3] in ts_js_1.commentPragmas)) {
            return false;
        }
        let pos = start;
        pushCommentRange(pos, match[1].length); // ///
        pos += match[1].length;
        pushClassification(pos, match[2].length, ts_js_1.ClassificationType.punctuation); // <
        pos += match[2].length;
        pushClassification(pos, match[3].length, ts_js_1.ClassificationType.jsxSelfClosingTagName); // element name
        pos += match[3].length;
        const attrText = match[4];
        let attrPos = pos;
        while (true) {
            const attrMatch = attributeRegex.exec(attrText);
            if (!attrMatch) {
                break;
            }
            const newAttrPos = pos + attrMatch.index + attrMatch[1].length; // whitespace
            if (newAttrPos > attrPos) {
                pushCommentRange(attrPos, newAttrPos - attrPos);
                attrPos = newAttrPos;
            }
            pushClassification(attrPos, attrMatch[2].length, ts_js_1.ClassificationType.jsxAttribute); // attribute name
            attrPos += attrMatch[2].length;
            if (attrMatch[3].length) {
                pushCommentRange(attrPos, attrMatch[3].length); // whitespace
                attrPos += attrMatch[3].length;
            }
            pushClassification(attrPos, attrMatch[4].length, ts_js_1.ClassificationType.operator); // =
            attrPos += attrMatch[4].length;
            if (attrMatch[5].length) {
                pushCommentRange(attrPos, attrMatch[5].length); // whitespace
                attrPos += attrMatch[5].length;
            }
            pushClassification(attrPos, attrMatch[6].length, ts_js_1.ClassificationType.jsxAttributeStringLiteralValue); // attribute value
            attrPos += attrMatch[6].length;
        }
        pos += match[4].length;
        if (pos > attrPos) {
            pushCommentRange(attrPos, pos - attrPos);
        }
        if (match[5]) {
            pushClassification(pos, match[5].length, ts_js_1.ClassificationType.punctuation); // />
            pos += match[5].length;
        }
        const end = start + width;
        if (pos < end) {
            pushCommentRange(pos, end - pos);
        }
        return true;
    }
    function processJSDocTemplateTag(tag) {
        for (const child of tag.getChildren()) {
            processElement(child);
        }
    }
    function classifyDisabledMergeCode(text, start, end) {
        // Classify the line that the ||||||| or ======= marker is on as a comment.
        // Then just lex all further tokens and add them to the result.
        let i;
        for (i = start; i < end; i++) {
            if ((0, ts_js_1.isLineBreak)(text.charCodeAt(i))) {
                break;
            }
        }
        pushClassification(start, i - start, ts_js_1.ClassificationType.comment);
        mergeConflictScanner.resetTokenState(i);
        while (mergeConflictScanner.getTokenEnd() < end) {
            classifyDisabledCodeToken();
        }
    }
    function classifyDisabledCodeToken() {
        const start = mergeConflictScanner.getTokenEnd();
        const tokenKind = mergeConflictScanner.scan();
        const end = mergeConflictScanner.getTokenEnd();
        const type = classifyTokenType(tokenKind);
        if (type) {
            pushClassification(start, end - start, type);
        }
    }
    /**
     * Returns true if node should be treated as classified and no further processing is required.
     * False will mean that node is not classified and traverse routine should recurse into node contents.
     */
    function tryClassifyNode(node) {
        if ((0, ts_js_1.isJSDoc)(node)) {
            return true;
        }
        if ((0, ts_js_1.nodeIsMissing)(node)) {
            return true;
        }
        const classifiedElementName = tryClassifyJsxElementName(node);
        if (!(0, ts_js_1.isToken)(node) && node.kind !== ts_js_1.SyntaxKind.JsxText && classifiedElementName === undefined) {
            return false;
        }
        const tokenStart = node.kind === ts_js_1.SyntaxKind.JsxText ? node.pos : classifyLeadingTriviaAndGetTokenStart(node);
        const tokenWidth = node.end - tokenStart;
        ts_js_1.Debug.assert(tokenWidth >= 0);
        if (tokenWidth > 0) {
            const type = classifiedElementName || classifyTokenType(node.kind, node);
            if (type) {
                pushClassification(tokenStart, tokenWidth, type);
            }
        }
        return true;
    }
    function tryClassifyJsxElementName(token) {
        switch (token.parent && token.parent.kind) {
            case ts_js_1.SyntaxKind.JsxOpeningElement:
                if (token.parent.tagName === token) {
                    return ts_js_1.ClassificationType.jsxOpenTagName;
                }
                break;
            case ts_js_1.SyntaxKind.JsxClosingElement:
                if (token.parent.tagName === token) {
                    return ts_js_1.ClassificationType.jsxCloseTagName;
                }
                break;
            case ts_js_1.SyntaxKind.JsxSelfClosingElement:
                if (token.parent.tagName === token) {
                    return ts_js_1.ClassificationType.jsxSelfClosingTagName;
                }
                break;
            case ts_js_1.SyntaxKind.JsxAttribute:
                if (token.parent.name === token) {
                    return ts_js_1.ClassificationType.jsxAttribute;
                }
                break;
        }
        return undefined;
    }
    // for accurate classification, the actual token should be passed in.  however, for
    // cases like 'disabled merge code' classification, we just get the token kind and
    // classify based on that instead.
    function classifyTokenType(tokenKind, token) {
        if ((0, ts_js_1.isKeyword)(tokenKind)) {
            return ts_js_1.ClassificationType.keyword;
        }
        // Special case `<` and `>`: If they appear in a generic context they are punctuation,
        // not operators.
        if (tokenKind === ts_js_1.SyntaxKind.LessThanToken || tokenKind === ts_js_1.SyntaxKind.GreaterThanToken) {
            // If the node owning the token has a type argument list or type parameter list, then
            // we can effectively assume that a '<' and '>' belong to those lists.
            if (token && (0, ts_js_1.getTypeArgumentOrTypeParameterList)(token.parent)) {
                return ts_js_1.ClassificationType.punctuation;
            }
        }
        if ((0, ts_js_1.isPunctuation)(tokenKind)) {
            if (token) {
                const parent = token.parent;
                if (tokenKind === ts_js_1.SyntaxKind.EqualsToken) {
                    // the '=' in a variable declaration is special cased here.
                    if (parent.kind === ts_js_1.SyntaxKind.VariableDeclaration ||
                        parent.kind === ts_js_1.SyntaxKind.PropertyDeclaration ||
                        parent.kind === ts_js_1.SyntaxKind.Parameter ||
                        parent.kind === ts_js_1.SyntaxKind.JsxAttribute) {
                        return ts_js_1.ClassificationType.operator;
                    }
                }
                if (parent.kind === ts_js_1.SyntaxKind.BinaryExpression ||
                    parent.kind === ts_js_1.SyntaxKind.PrefixUnaryExpression ||
                    parent.kind === ts_js_1.SyntaxKind.PostfixUnaryExpression ||
                    parent.kind === ts_js_1.SyntaxKind.ConditionalExpression) {
                    return ts_js_1.ClassificationType.operator;
                }
            }
            return ts_js_1.ClassificationType.punctuation;
        }
        else if (tokenKind === ts_js_1.SyntaxKind.NumericLiteral) {
            return ts_js_1.ClassificationType.numericLiteral;
        }
        else if (tokenKind === ts_js_1.SyntaxKind.BigIntLiteral) {
            return ts_js_1.ClassificationType.bigintLiteral;
        }
        else if (tokenKind === ts_js_1.SyntaxKind.StringLiteral) {
            return token && token.parent.kind === ts_js_1.SyntaxKind.JsxAttribute ? ts_js_1.ClassificationType.jsxAttributeStringLiteralValue : ts_js_1.ClassificationType.stringLiteral;
        }
        else if (tokenKind === ts_js_1.SyntaxKind.RegularExpressionLiteral) {
            // TODO: we should get another classification type for these literals.
            return ts_js_1.ClassificationType.stringLiteral;
        }
        else if ((0, ts_js_1.isTemplateLiteralKind)(tokenKind)) {
            // TODO (drosen): we should *also* get another classification type for these literals.
            return ts_js_1.ClassificationType.stringLiteral;
        }
        else if (tokenKind === ts_js_1.SyntaxKind.JsxText) {
            return ts_js_1.ClassificationType.jsxText;
        }
        else if (tokenKind === ts_js_1.SyntaxKind.Identifier) {
            if (token) {
                switch (token.parent.kind) {
                    case ts_js_1.SyntaxKind.ClassDeclaration:
                        if (token.parent.name === token) {
                            return ts_js_1.ClassificationType.className;
                        }
                        return;
                    case ts_js_1.SyntaxKind.TypeParameter:
                        if (token.parent.name === token) {
                            return ts_js_1.ClassificationType.typeParameterName;
                        }
                        return;
                    case ts_js_1.SyntaxKind.InterfaceDeclaration:
                        if (token.parent.name === token) {
                            return ts_js_1.ClassificationType.interfaceName;
                        }
                        return;
                    case ts_js_1.SyntaxKind.EnumDeclaration:
                        if (token.parent.name === token) {
                            return ts_js_1.ClassificationType.enumName;
                        }
                        return;
                    case ts_js_1.SyntaxKind.ModuleDeclaration:
                        if (token.parent.name === token) {
                            return ts_js_1.ClassificationType.moduleName;
                        }
                        return;
                    case ts_js_1.SyntaxKind.Parameter:
                        if (token.parent.name === token) {
                            return (0, ts_js_1.isThisIdentifier)(token) ? ts_js_1.ClassificationType.keyword : ts_js_1.ClassificationType.parameterName;
                        }
                        return;
                }
                if ((0, ts_js_1.isConstTypeReference)(token.parent)) {
                    return ts_js_1.ClassificationType.keyword;
                }
            }
            return ts_js_1.ClassificationType.identifier;
        }
    }
    function processElement(element) {
        if (!element) {
            return;
        }
        // Ignore nodes that don't intersect the original span to classify.
        if ((0, ts_js_1.decodedTextSpanIntersectsWith)(spanStart, spanLength, element.pos, element.getFullWidth())) {
            checkForClassificationCancellation(cancellationToken, element.kind);
            for (const child of element.getChildren(sourceFile)) {
                if (!tryClassifyNode(child)) {
                    // Recurse into our child nodes.
                    processElement(child);
                }
            }
        }
    }
}
