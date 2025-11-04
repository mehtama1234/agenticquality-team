#!/usr/bin/env python3
import sys
sys.path.append('/usr/lib/python3/dist-packages')
import openpyxl
import json

def read_excel_file(file_path):
    """Read Excel file and extract all data"""
    wb = openpyxl.load_workbook(file_path, data_only=True)
    data = {}
    
    for sheet_name in wb.sheetnames:
        sheet = wb[sheet_name]
        sheet_data = []
        
        # Get all data from the sheet
        for row in sheet.iter_rows():
            row_data = []
            for cell in row:
                value = cell.value
                if value is not None:
                    row_data.append(str(value))
                else:
                    row_data.append("")
            # Only add non-empty rows
            if any(cell for cell in row_data):
                sheet_data.append(row_data)
        
        data[sheet_name] = sheet_data
    
    return data

if __name__ == "__main__":
    file_path = "RouterandQualityMoEAnalysisII.xlsx"
    try:
        excel_data = read_excel_file(file_path)
        
        # Print summary
        print("=== Excel File Analysis ===")
        print(f"Number of sheets: {len(excel_data)}")
        print("\nSheet names:")
        for sheet_name in excel_data.keys():
            print(f"- {sheet_name} ({len(excel_data[sheet_name])} rows)")
        
        # Print detailed data for each sheet
        for sheet_name, sheet_data in excel_data.items():
            print(f"\n\n=== Sheet: {sheet_name} ===")
            for i, row in enumerate(sheet_data[:50]):  # Limit to first 50 rows
                print(f"Row {i}: {row}")
                
    except Exception as e:
        print(f"Error reading Excel file: {e}")