"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var react_1 = require("react");
var renderer_1 = require("@react-pdf/renderer");
var styles = renderer_1.StyleSheet.create({
    page: {
        backgroundColor: "#E4E4E4",
    },
    section: {
        margin: 10,
        padding: 10,
    },
    heading: {
        fontSize: 24,
        fontWeight: 600,
        color: "#131925",
        marginBottom: 8
    },
    statement: {
        fontSize: 20,
        color: "#131925",
        lineHeight: 1.4,
        marginBottom: 4,
    },
    divider: {
        width: "100%",
        height: 1,
        backgroundColor: "#999999",
        margin: "24px 0 24px 0"
    },
    paragraph: {
        fontSize: 12,
        color: "#212935",
        lineHeight: 1.67,
    },
    columnParent: {
        flexDirection: "row",
        justifyContent: "space-between"
    },
    columnStart: {
        flex: 1,
    },
    columnEnd: {
        flex: 1,
        alignItems: "flex-end"
    },
});
var PDF = function (_a) {
    var data = _a.data;
    return (<renderer_1.Document>
                     
                     <renderer_1.Page size="A4" style={styles.page}>
                        
                        <renderer_1.View style={styles.section}>
                              <renderer_1.View style={styles.columnParent}>
                                    
                                    <renderer_1.View style={styles.columnStart}>
                                       <renderer_1.Text style={styles.heading}>{data.companyName}</renderer_1.Text>
                                       <renderer_1.Text style={styles.paragraph}>{data.companyPhone}</renderer_1.Text>
                                       <renderer_1.Text style={styles.paragraph}>{data.companyEmail}</renderer_1.Text>
                                    </renderer_1.View>
                                    
                                    <renderer_1.View style={styles.columnEnd}>
                                       <renderer_1.Text style={styles.heading}>Receipt</renderer_1.Text>
                                       <renderer_1.Text style={styles.paragraph}>Receipt number: {data.receiptNumber}</renderer_1.Text>
                                       <renderer_1.Text style={styles.paragraph}>Date paid: {data.datePaid}</renderer_1.Text>
                                       <renderer_1.Text style={styles.paragraph}>Payment method: {data.paymentMethod}</renderer_1.Text>
                                    </renderer_1.View>

                              </renderer_1.View>

                              <renderer_1.View style={styles.divider}></renderer_1.View>
                              
                              <renderer_1.View>
                                 <renderer_1.Text style={styles.statement}>{"".concat(data.amount, " paid on ").concat(data.datePaid)}</renderer_1.Text>
                                 <renderer_1.Text style={styles.paragraph}>Thank you for your business!</renderer_1.Text>
                              </renderer_1.View>
                        
                        </renderer_1.View>
                     
                     </renderer_1.Page>

               </renderer_1.Document>);
};
exports.default = (function (data) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, renderer_1.default.renderToStream(<PDF {...{ data: data }}/>)];
            case 1: 
            // return await ReactPDF.renderToStream(<PDF {...{ data }} />);
            return [2 /*return*/, _a.sent()];
        }
    });
}); });
