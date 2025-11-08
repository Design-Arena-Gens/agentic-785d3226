'use client'

import { useState } from 'react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

interface Item {
  description: string
  quantity: number
  rate: number
  amount: number
}

interface ChallanData {
  challanNumber: string
  challanDate: string
  fromName: string
  fromAddress: string
  fromGST: string
  fromContact: string
  toName: string
  toAddress: string
  toGST: string
  toContact: string
  items: Item[]
  notes: string
  taxRate: number
}

export default function Home() {
  const [challanData, setChallanData] = useState<ChallanData>({
    challanNumber: `CH-${Date.now()}`,
    challanDate: new Date().toISOString().split('T')[0],
    fromName: '',
    fromAddress: '',
    fromGST: '',
    fromContact: '',
    toName: '',
    toAddress: '',
    toGST: '',
    toContact: '',
    items: [],
    notes: '',
    taxRate: 18,
  })

  const [currentItem, setCurrentItem] = useState<Item>({
    description: '',
    quantity: 1,
    rate: 0,
    amount: 0,
  })

  const handleInputChange = (field: keyof ChallanData, value: any) => {
    setChallanData({ ...challanData, [field]: value })
  }

  const handleItemChange = (field: keyof Item, value: any) => {
    const updated = { ...currentItem, [field]: value }
    if (field === 'quantity' || field === 'rate') {
      updated.amount = updated.quantity * updated.rate
    }
    setCurrentItem(updated)
  }

  const addItem = () => {
    if (currentItem.description && currentItem.quantity > 0 && currentItem.rate > 0) {
      setChallanData({
        ...challanData,
        items: [...challanData.items, currentItem],
      })
      setCurrentItem({
        description: '',
        quantity: 1,
        rate: 0,
        amount: 0,
      })
    }
  }

  const removeItem = (index: number) => {
    const newItems = challanData.items.filter((_, i) => i !== index)
    setChallanData({ ...challanData, items: newItems })
  }

  const calculateSubtotal = () => {
    return challanData.items.reduce((sum, item) => sum + item.amount, 0)
  }

  const calculateTax = () => {
    return (calculateSubtotal() * challanData.taxRate) / 100
  }

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax()
  }

  const downloadPDF = async () => {
    const element = document.getElementById('challan-preview')
    if (!element) return

    const canvas = await html2canvas(element, {
      scale: 2,
      logging: false,
      useCORS: true,
    })

    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`Challan-${challanData.challanNumber}.pdf`)
  }

  const printChallan = () => {
    window.print()
  }

  const resetForm = () => {
    setChallanData({
      challanNumber: `CH-${Date.now()}`,
      challanDate: new Date().toISOString().split('T')[0],
      fromName: '',
      fromAddress: '',
      fromGST: '',
      fromContact: '',
      toName: '',
      toAddress: '',
      toGST: '',
      toContact: '',
      items: [],
      notes: '',
      taxRate: 18,
    })
    setCurrentItem({
      description: '',
      quantity: 1,
      rate: 0,
      amount: 0,
    })
  }

  return (
    <div className="container">
      <div className="header">
        <h1>📄 Challan Generator</h1>
        <p>Create professional delivery challans and invoices instantly</p>
      </div>

      <div className="content">
        <div className="form-section">
          <div>
            <h2 className="section-title">Challan Details</h2>
            <div className="form-group">
              <label>Challan Number</label>
              <input
                type="text"
                value={challanData.challanNumber}
                onChange={(e) => handleInputChange('challanNumber', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={challanData.challanDate}
                onChange={(e) => handleInputChange('challanDate', e.target.value)}
              />
            </div>
          </div>

          <div>
            <h2 className="section-title">From (Sender)</h2>
            <div className="form-group">
              <label>Name/Company</label>
              <input
                type="text"
                value={challanData.fromName}
                onChange={(e) => handleInputChange('fromName', e.target.value)}
                placeholder="Your Company Name"
              />
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea
                value={challanData.fromAddress}
                onChange={(e) => handleInputChange('fromAddress', e.target.value)}
                placeholder="Your complete address"
              />
            </div>
            <div className="form-group">
              <label>GST Number</label>
              <input
                type="text"
                value={challanData.fromGST}
                onChange={(e) => handleInputChange('fromGST', e.target.value)}
                placeholder="GST Number (Optional)"
              />
            </div>
            <div className="form-group">
              <label>Contact</label>
              <input
                type="text"
                value={challanData.fromContact}
                onChange={(e) => handleInputChange('fromContact', e.target.value)}
                placeholder="Phone/Email"
              />
            </div>
          </div>

          <div>
            <h2 className="section-title">To (Recipient)</h2>
            <div className="form-group">
              <label>Name/Company</label>
              <input
                type="text"
                value={challanData.toName}
                onChange={(e) => handleInputChange('toName', e.target.value)}
                placeholder="Recipient Company Name"
              />
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea
                value={challanData.toAddress}
                onChange={(e) => handleInputChange('toAddress', e.target.value)}
                placeholder="Recipient address"
              />
            </div>
            <div className="form-group">
              <label>GST Number</label>
              <input
                type="text"
                value={challanData.toGST}
                onChange={(e) => handleInputChange('toGST', e.target.value)}
                placeholder="GST Number (Optional)"
              />
            </div>
            <div className="form-group">
              <label>Contact</label>
              <input
                type="text"
                value={challanData.toContact}
                onChange={(e) => handleInputChange('toContact', e.target.value)}
                placeholder="Phone/Email"
              />
            </div>
          </div>

          <div className="items-section">
            <h2 className="section-title">Add Items</h2>
            <div className="item-row">
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={currentItem.description}
                  onChange={(e) => handleItemChange('description', e.target.value)}
                  placeholder="Item description"
                />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  value={currentItem.quantity}
                  onChange={(e) => handleItemChange('quantity', parseFloat(e.target.value) || 0)}
                  min="1"
                />
              </div>
              <div className="form-group">
                <label>Rate</label>
                <input
                  type="number"
                  value={currentItem.rate}
                  onChange={(e) => handleItemChange('rate', parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  value={currentItem.amount.toFixed(2)}
                  readOnly
                  disabled
                />
              </div>
              <button className="btn btn-success" onClick={addItem} style={{ height: '48px' }}>
                Add
              </button>
            </div>
          </div>

          <div>
            <h2 className="section-title">Additional Details</h2>
            <div className="form-group">
              <label>Tax Rate (%)</label>
              <input
                type="number"
                value={challanData.taxRate}
                onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value) || 0)}
                min="0"
                max="100"
                step="0.01"
              />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea
                value={challanData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Additional notes or terms"
              />
            </div>
          </div>

          <div className="actions">
            <button className="btn btn-primary" onClick={downloadPDF}>
              Download PDF
            </button>
            <button className="btn btn-secondary" onClick={printChallan}>
              Print
            </button>
            <button className="btn btn-secondary" onClick={resetForm}>
              Reset
            </button>
          </div>
        </div>

        <div className="preview-section">
          <div id="challan-preview" className="challan-preview">
            <div className="challan-header">
              <h2>DELIVERY CHALLAN</h2>
              <p>Challan No: {challanData.challanNumber}</p>
              <p>Date: {challanData.challanDate}</p>
            </div>

            <div className="challan-info">
              <div className="info-block">
                <h3>From:</h3>
                <p><strong>{challanData.fromName || 'Sender Name'}</strong></p>
                <p>{challanData.fromAddress || 'Sender Address'}</p>
                {challanData.fromGST && <p>GST: {challanData.fromGST}</p>}
                <p>{challanData.fromContact || 'Contact'}</p>
              </div>

              <div className="info-block">
                <h3>To:</h3>
                <p><strong>{challanData.toName || 'Recipient Name'}</strong></p>
                <p>{challanData.toAddress || 'Recipient Address'}</p>
                {challanData.toGST && <p>GST: {challanData.toGST}</p>}
                <p>{challanData.toContact || 'Contact'}</p>
              </div>
            </div>

            {challanData.items.length > 0 ? (
              <>
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Description</th>
                      <th className="text-right">Qty</th>
                      <th className="text-right">Rate</th>
                      <th className="text-right">Amount</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {challanData.items.map((item, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{item.description}</td>
                        <td className="text-right">{item.quantity}</td>
                        <td className="text-right">₹{item.rate.toFixed(2)}</td>
                        <td className="text-right">₹{item.amount.toFixed(2)}</td>
                        <td>
                          <button
                            className="btn btn-danger"
                            onClick={() => removeItem(index)}
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="total-section">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>₹{calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="total-row">
                    <span>Tax ({challanData.taxRate}%):</span>
                    <span>₹{calculateTax().toFixed(2)}</span>
                  </div>
                  <div className="total-row grand-total">
                    <span>Total:</span>
                    <span>₹{calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>No items added yet. Add items to see the preview.</p>
              </div>
            )}

            {challanData.notes && (
              <div style={{ marginTop: '30px', borderTop: '1px solid #e0e0e0', paddingTop: '20px' }}>
                <h3 style={{ color: '#667eea', marginBottom: '10px' }}>Notes:</h3>
                <p style={{ color: '#555', lineHeight: '1.6' }}>{challanData.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white;
            padding: 0;
          }
          .container {
            box-shadow: none;
            max-width: 100%;
          }
          .header,
          .form-section,
          .actions {
            display: none !important;
          }
          .content {
            display: block;
            padding: 0;
          }
          .preview-section {
            border: none;
          }
        }
      `}</style>
    </div>
  )
}
