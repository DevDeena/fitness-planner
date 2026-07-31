import sys
import docx
import openpyxl
from pptx import Presentation

def read_docx(file_path):
    print(f"\n--- {file_path} ---")
    try:
        doc = docx.Document(file_path)
        for para in doc.paragraphs:
            if para.text.strip():
                print(para.text)
        for table in doc.tables:
            for row in table.rows:
                print(" | ".join([cell.text.strip() for cell in row.cells]))
    except Exception as e:
        print(f"Error reading docx: {e}")

def read_xlsx(file_path):
    print(f"\n--- {file_path} ---")
    try:
        wb = openpyxl.load_workbook(file_path, data_only=True)
        for sheet_name in wb.sheetnames:
            print(f"\nSheet: {sheet_name}")
            sheet = wb[sheet_name]
            for row in sheet.iter_rows(values_only=True):
                if any(row):
                    print(" | ".join([str(cell) if cell is not None else "" for cell in row]))
    except Exception as e:
        print(f"Error reading xlsx: {e}")

def read_pptx(file_path):
    print(f"\n--- {file_path} ---")
    try:
        prs = Presentation(file_path)
        for i, slide in enumerate(prs.slides):
            print(f"\nSlide {i+1}:")
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    print(shape.text)
                if shape.has_table:
                    for row in shape.table.rows:
                        print(" | ".join([cell.text.strip() for cell in row.cells]))
    except Exception as e:
        print(f"Error reading pptx: {e}")

read_docx("Template for RMMM Plan.docx")
read_xlsx("Template for Functional Test Cases.xlsx")
read_pptx("Template for Maintenance Process Model.pptx")
