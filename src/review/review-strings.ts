// Chuoi hien thi cua cua so on tap.
export const R = {
  progress: (i: number, total: number): string => `Câu ${i}/${total}`,
  typeLabel: 'Gõ từ tiếng Anh có nghĩa:',
  choiceLabel: 'Chọn nghĩa đúng của:',
  right: 'Đúng!',
  wrong: (answer: string): string => `Chưa đúng. Đáp án: ${answer}`,
  snoozeOption: (min: number): string => (min % 60 === 0 ? `${min / 60} giờ` : `${min} phút`),
  summary: (correct: number, answered: number): string =>
    answered === 0 ? 'Xong lượt ôn.' : `Xong lượt ôn: đúng ${correct}/${answered} câu.`,
  empty: 'Sổ từ đang trống. Dịch Anh → Việt một từ hoặc cụm ngắn để bắt đầu.',
  removed: (w: string): string => `Đã xóa «${w}» khỏi sổ`,
  loadFailed: 'Không đọc được sổ từ.',
  snoozeFailed: 'Không đặt được lời nhắc. Thử lại.',
  removeFailed: 'Không xóa được từ khỏi sổ. Thử lại.',
  undoFailed: 'Không hoàn tác được.',
};
