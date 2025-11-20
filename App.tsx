
import React, { useState, useEffect } from 'react';
import { Printer, Download, Save, Settings, CloudUpload, Loader2, Users } from 'lucide-react';
import Swal from 'sweetalert2';
import InvoicePreview from './components/InvoicePreview';
import InvoiceForm from './components/InvoiceForm';
import SettingsDialog from './components/SettingsDialog';
import CustomerFormDialog from './components/CustomerFormDialog';
import { saveInvoiceToSheet, saveCustomerToSheet } from './services/sheetService';
import { InvoiceData, CustomerDatabaseEntry } from './types';

const DEFAULT_INVOICE: InvoiceData = {
  invoiceNumber: 'INV-2567/001',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  seller: {
    name: 'บริษัท เอบีซี จำกัด',
    address: '123 อาคารสาทร ชั้น 5 ถ.สาทรเหนือ แขวงสีลม เขตบางรัก กรุงเทพฯ 10500',
    taxId: '0105551234567',
    phone: '02-123-4567',
    promptPayId: '0973215252'
  },
  customer: {
    name: 'คุณสมชาย ใจดี',
    address: '456 หมู่บ้านสุขใจ ซ.5 ถ.ลาดพร้าว แขวงจอมพล เขตจตุจักร กรุงเทพฯ 10900',
    taxId: '1100555987654'
  },
  items: [
    { id: '1', description: 'ค่าออกแบบเว็บไซต์ (Web Design)', quantity: 1, price: 15000 },
    { id: '2', description: 'ค่าเช่าโฮสติ้งรายปี (Hosting / Year)', quantity: 1, price: 2500 },
    { id: '3', description: 'โดเมนเนม (Domain Name)', quantity: 1, price: 950 },
  ],
  taxRate: 7,
  notes: 'กรุณาชำระเงินภายในวันที่กำหนดเพื่อรักษาสถานะบริการ'
};

function App() {
  const [invoiceData, setInvoiceData] = useState<InvoiceData>(DEFAULT_INVOICE);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCustomerFormOpen, setIsCustomerFormOpen] = useState(false);
  const [scriptUrl, setScriptUrl] = useState(() => localStorage.getItem('thai_inv_script_url') || '');
  const [isSaving, setIsSaving] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleSaveSettings = (url: string) => {
    setScriptUrl(url);
    localStorage.setItem('thai_inv_script_url', url);
  };

  const checkScriptUrl = () => {
    if (!scriptUrl) {
        Swal.fire({
          icon: 'warning',
          title: 'ยังไม่ได้ตั้งค่าการเชื่อมต่อ',
          text: 'กรุณาระบุ Web App URL ในเมนูตั้งค่าก่อนใช้งานฟีเจอร์นี้',
          confirmButtonText: 'ไปที่ตั้งค่า',
          confirmButtonColor: '#2563eb'
        }).then((result) => {
          if (result.isConfirmed) {
            setIsSettingsOpen(true);
          }
        });
        return false;
    }
    return true;
  };

  const handleSaveCustomer = async (customerData: CustomerDatabaseEntry) => {
    if (!checkScriptUrl()) return;

    setIsSaving(true);
    const success = await saveCustomerToSheet(customerData, scriptUrl);
    setIsSaving(false);

    if (success) {
        setIsCustomerFormOpen(false);
        Swal.fire({
            icon: 'success',
            title: 'บันทึกข้อมูลลูกค้าสำเร็จ!',
            text: 'ข้อมูลถูกเพิ่มลงใน Sheet "Customers" เรียบร้อยแล้ว',
            confirmButtonColor: '#16a34a',
            timer: 2000
        });
    } else {
        Swal.fire({
            icon: 'error',
            title: 'บันทึกไม่สำเร็จ',
            text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ',
            confirmButtonColor: '#d33'
        });
    }
  };

  const handleSaveInvoiceToCloud = async () => {
    if (!checkScriptUrl()) return;
    
    const result = await Swal.fire({
      title: 'ยืนยันการบันทึกบิล?',
      text: "ข้อมูลบิลนี้จะถูกส่งไปยัง Google Sheet ของคุณ",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#d33',
      confirmButtonText: 'ยืนยันบันทึก',
      cancelButtonText: 'ยกเลิก'
    });

    if (result.isConfirmed) {
      setIsSaving(true);
      
      Swal.fire({
        title: 'กำลังบันทึกข้อมูล...',
        html: 'กรุณารอสักครู่ ระบบกำลังส่งข้อมูลไปยัง Google Sheet',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });
      
      const success = await saveInvoiceToSheet(invoiceData, scriptUrl);
      setIsSaving(false);

      if (success) {
        Swal.fire({
          icon: 'success',
          title: 'บันทึกสำเร็จ!',
          text: 'ข้อมูลถูกบันทึกลง Google Sheet เรียบร้อยแล้ว',
          confirmButtonColor: '#16a34a',
          timer: 2000
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'บันทึกไม่สำเร็จ',
          text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาตรวจสอบ URL หรือลองใหม่อีกครั้ง',
          confirmButtonColor: '#d33'
        });
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SettingsDialog 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        savedUrl={scriptUrl}
        onSaveUrl={handleSaveSettings}
      />

      <CustomerFormDialog 
        isOpen={isCustomerFormOpen}
        onClose={() => setIsCustomerFormOpen(false)}
        onSave={handleSaveCustomer}
        isSaving={isSaving}
      />

      {/* Top Bar - No Print */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 no-print shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="bg-primary text-white p-2 rounded-lg font-bold font-display text-lg shadow-sm">
                    ThaiInv
                </div>
                <h1 className="text-xl font-bold text-gray-800 hidden sm:block">ระบบออกบิล & QR PromptPay</h1>
            </div>
            
            <div className="flex items-center gap-3">
                <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="p-2 text-gray-500 hover:text-primary hover:bg-blue-50 rounded-full transition border border-transparent hover:border-blue-100"
                    title="ตั้งค่าการเชื่อมต่อ"
                >
                    <Settings size={20} />
                </button>

                 {/* New Customer Button */}
                 <button 
                    onClick={() => setIsCustomerFormOpen(true)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg shadow-sm text-sm font-medium transition bg-white border border-green-200 text-green-700 hover:bg-green-50"
                    title="บันทึกข้อมูลลูกค้าใหม่"
                >
                    <Users size={18} />
                    <span className="hidden sm:inline">ลงทะเบียนลูกค้า</span>
                </button>

                 <button 
                    onClick={handleSaveInvoiceToCloud}
                    disabled={isSaving}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-sm text-sm font-medium transition ${
                        scriptUrl 
                        ? 'bg-green-600 text-white hover:bg-green-700' 
                        : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                    }`}
                    title={scriptUrl ? "บันทึกลง Google Sheet" : "กรุณาตั้งค่า URL ก่อน"}
                >
                    {isSaving ? <Loader2 className="animate-spin" size={18} /> : <CloudUpload size={18} />}
                    <span className="hidden sm:inline">บันทึกบิล</span>
                </button>

                 <button 
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition shadow-sm text-sm font-medium"
                >
                    <Printer size={18} />
                    <span className="hidden sm:inline">พิมพ์ / PDF</span>
                </button>
            </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col lg:flex-row overflow-hidden h-[calc(100vh-64px)]">
        {/* Left Side: Editor (Scrollable) */}
        <div className="w-full lg:w-[450px] bg-gray-50 border-r border-gray-200 overflow-y-auto no-print z-40">
            <div className="p-4">
                <InvoiceForm data={invoiceData} onChange={setInvoiceData} />
            </div>
        </div>

        {/* Right Side: Preview (Scrollable container) */}
        <div className="flex-grow bg-slate-200 overflow-y-auto p-4 sm:p-8 lg:p-12 flex justify-center">
            <div className="w-full max-w-[21cm]">
                <InvoicePreview data={invoiceData} />
            </div>
        </div>
      </main>
    </div>
  );
}

export default App;
