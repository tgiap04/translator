// Chuoi tieng Viet hien thi tren tooltip - gom mot cho de de i18n sau nay.
// Khong rai literal trong tooltip-view.ts / tooltip-controller.ts.

export const STRINGS = {
  pendingBody: 'Đang dịch…',
  noSelectionBody: 'Chưa bôi đen đoạn nào.',
  tooLongBody: (length: number, max: number): string =>
    `Đoạn dài ${length.toLocaleString('vi-VN')} ký tự, vượt mức ${max.toLocaleString('vi-VN')}. ` +
    'Hãy bôi đen đoạn ngắn hơn.',
  errorFallback: 'Có lỗi khi dịch. Thử lại sau.',
  swapAriaLabel: 'Đổi chiều dịch',
  saveAriaLabel: 'Lưu vào sổ từ để ôn',
  unsaveAriaLabel: 'Bỏ khỏi sổ từ',
  closeAriaLabel: 'Đóng tooltip dịch',
  copyLabel: 'Sao chép',
  copyAriaLabel: 'Sao chép bản dịch',
  copiedLabel: 'Đã chép',
  copyFailedLabel: 'Không chép được',
  sourceAriaLabel: 'Đoạn văn gốc',
  resultAriaLabel: 'Kết quả dịch',
} as const;

