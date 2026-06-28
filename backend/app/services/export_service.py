import base64
import csv
import io
from datetime import datetime, timezone

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    HRFlowable,
    Image as RLImage,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from app.db.models import PredictionRecord


def _b64_to_rl_image(data_url: str, width: float, height: float) -> RLImage | None:
    """Base64 data URL'den ReportLab Image oluşturur."""
    try:
        if "," in data_url:
            b64_str = data_url.split(",", 1)[1]
        else:
            b64_str = data_url
        img_bytes = base64.b64decode(b64_str)
        return RLImage(io.BytesIO(img_bytes), width=width, height=height)
    except Exception:
        return None


# ─── CSV ──────────────────────────────────────────────────────────────────────

def build_csv(records: list[PredictionRecord]) -> bytes:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        ["ID", "Prediction", "Confidence (%)", "Inference Time (s)",
         "Model", "Filename", "Created At"]
    )
    for r in records:
        writer.writerow([
            r.id,
            r.prediction,
            f"{r.confidence:.2f}",
            f"{r.inference_time:.3f}",
            r.model_name,
            r.filename or "",
            r.created_at.strftime("%Y-%m-%d %H:%M:%S UTC"),
        ])
    return output.getvalue().encode("utf-8-sig")  # BOM for Excel compatibility


# ─── PDF ──────────────────────────────────────────────────────────────────────

PRIMARY = colors.HexColor("#2563EB")
SUCCESS = colors.HexColor("#10B981")
LIGHT_GRAY = colors.HexColor("#F8FAFC")
BORDER = colors.HexColor("#E2E8F0")
TEXT = colors.HexColor("#1E293B")
MUTED = colors.HexColor("#64748B")


def _header_style() -> ParagraphStyle:
    styles = getSampleStyleSheet()
    return ParagraphStyle(
        "WBCHeader",
        parent=styles["Normal"],
        fontSize=20,
        textColor=PRIMARY,
        fontName="Helvetica-Bold",
        spaceAfter=4,
    )


def _sub_style() -> ParagraphStyle:
    styles = getSampleStyleSheet()
    return ParagraphStyle(
        "WBCSub",
        parent=styles["Normal"],
        fontSize=9,
        textColor=MUTED,
        fontName="Helvetica",
    )


def _body_style() -> ParagraphStyle:
    styles = getSampleStyleSheet()
    return ParagraphStyle(
        "WBCBody",
        parent=styles["Normal"],
        fontSize=10,
        textColor=TEXT,
        fontName="Helvetica",
    )


def build_pdf_history(records: list[PredictionRecord]) -> bytes:
    """Tahmin geçmişi PDF raporu."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=1.8 * cm,
        leftMargin=1.8 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    elements = []
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    elements.append(Paragraph("WBC Cell Classification System", _header_style()))
    elements.append(Paragraph(f"Prediction History Report — Generated: {now}", _sub_style()))
    elements.append(Spacer(1, 0.4 * cm))
    elements.append(HRFlowable(width="100%", thickness=1, color=PRIMARY))
    elements.append(Spacer(1, 0.5 * cm))
    elements.append(Paragraph(f"Total Records: {len(records)}", _body_style()))
    elements.append(Spacer(1, 0.5 * cm))

    if not records:
        elements.append(Paragraph("No predictions found.", _body_style()))
    else:
        table_data = [["#", "Prediction", "Confidence", "Inf. Time", "Model", "Date"]]
        for r in records:
            table_data.append([
                str(r.id),
                r.prediction,
                f"{r.confidence:.2f}%",
                f"{r.inference_time:.3f}s",
                r.model_name,
                r.created_at.strftime("%Y-%m-%d %H:%M"),
            ])

        col_widths = [1.2 * cm, 4 * cm, 2.8 * cm, 2.4 * cm, 3.6 * cm, 3.8 * cm]
        table = Table(table_data, colWidths=col_widths, repeatRows=1)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 9),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT_GRAY]),
            ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
            ("FONTSIZE", (0, 1), (-1, -1), 8),
            ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        elements.append(table)

    doc.build(elements)
    return buffer.getvalue()


def build_pdf_single(record: PredictionRecord) -> bytes:
    """Tek tahmin sonucu PDF raporu."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2.5 * cm,
        bottomMargin=2 * cm,
    )

    elements = []

    elements.append(Paragraph("WBC Cell Classification System", _header_style()))
    elements.append(Spacer(1, 0.4 * cm))
    elements.append(HRFlowable(width="100%", thickness=1, color=PRIMARY))
    elements.append(Spacer(1, 0.8 * cm))

    result_data = [
        ["Field", "Value"],
        ["Prediction", record.prediction],
        ["Confidence", f"{record.confidence:.2f}%"],
        ["Inference Time", f"{record.inference_time:.3f} sec"],
        ["Model", record.model_name],
        ["File", record.filename or "—"],
        ["Date", record.created_at.strftime("%Y-%m-%d %H:%M:%S UTC")],
    ]

    result_table = Table(result_data, colWidths=[6 * cm, 11 * cm])
    result_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("FONTNAME", (0, 1), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("FONTNAME", (1, 1), (1, -1), "Helvetica"),
        ("ALIGN", (0, 0), (-1, -1), "LEFT"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT_GRAY]),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
    ]))
    elements.append(result_table)
    elements.append(Spacer(1, 0.8 * cm))

    probs = record.probabilities
    if probs:
        elements.append(Paragraph("Class Probabilities", ParagraphStyle(
            "WBCSection", fontSize=11, textColor=PRIMARY, fontName="Helvetica-Bold", spaceAfter=6
        )))
        prob_data = [["Cell Type", "Probability"]]
        for cls, prob in sorted(probs.items(), key=lambda x: x[1], reverse=True):
            prob_data.append([cls, f"{prob:.2f}%"])

        prob_table = Table(prob_data, colWidths=[8.5 * cm, 8.5 * cm])
        prob_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#3B82F6")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 9),
            ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
            ("FONTSIZE", (0, 1), (-1, -1), 9),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT_GRAY]),
            ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        elements.append(prob_table)

    # ── Görüntüler ──────────────────────────────────────────────────────────────
    img_size = 7.5 * cm
    orig_img = _b64_to_rl_image(record.original_image_b64 or "", img_size, img_size)
    proc_img = _b64_to_rl_image(record.processed_image_b64 or "", img_size, img_size)

    if orig_img or proc_img:
        elements.append(Spacer(1, 0.6 * cm))
        elements.append(Paragraph("Cell Images", ParagraphStyle(
            "WBCSection2", fontSize=11, textColor=PRIMARY, fontName="Helvetica-Bold", spaceAfter=6
        )))

        label_style = ParagraphStyle(
            "ImgLabel", fontSize=8, textColor=MUTED,
            fontName="Helvetica", alignment=1, spaceAfter=4,
        )
        cell_data = []
        label_row = []
        img_row = []

        if orig_img:
            img_row.append(orig_img)
            label_row.append(Paragraph("Original Image", label_style))
        if proc_img:
            img_row.append(proc_img)
            label_row.append(Paragraph("Processed Image (CLAHE)", label_style))

        cell_data.append(img_row)
        cell_data.append(label_row)

        col_w = img_size + 0.5 * cm
        img_table = Table(cell_data, colWidths=[col_w] * len(img_row))
        img_table.setStyle(TableStyle([
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        elements.append(img_table)

    elements.append(Spacer(1, 1 * cm))
    elements.append(HRFlowable(width="100%", thickness=0.5, color=BORDER))
    elements.append(Spacer(1, 0.3 * cm))
    elements.append(Paragraph(
        "This report is generated automatically by WBC Classification System. "
        "For clinical use, please consult a qualified hematologist.",
        ParagraphStyle("WBCDisclaimer", fontSize=7, textColor=MUTED, fontName="Helvetica-Oblique"),
    ))

    doc.build(elements)
    return buffer.getvalue()
