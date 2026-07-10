import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, AlertCircle, Info } from "lucide-react";

// 1. 빠져있던 설정값들(props)을 완벽하게 추가!
interface CustomAlertProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  type?: "success" | "error" | "info";
  onConfirm?: () => void; // 확인 버튼을 눌렀을 때 실행될 함수
  confirmText?: string; // 확인 버튼의 글자
  cancelText?: string; // 취소 버튼의 글자
  showCancel?: boolean; // 취소 버튼을 보여줄지 말지 결정
}

export function CustomAlert({
  isOpen,
  onClose,
  title,
  message,
  type = "info",
  onConfirm,
  confirmText = "確認", // 기본값: "확인"
  cancelText = "キャンセル", // 기본값: "취소"
  showCancel = false, // 기본적으로 취소 버튼은 숨김 (일반 알림창 용도)
}: CustomAlertProps) {
  const icons = {
    success: <CheckCircle className="w-12 h-12 text-green-500" />,
    error: <AlertCircle className="w-12 h-12 text-red-500" />,
    info: <Info className="w-12 h-12 text-blue-500" />,
  };

  const gradients = {
    success: "from-green-500 to-emerald-500",
    error: "from-red-500 to-pink-500",
    info: "from-blue-500 to-sky-500",
  };

  // 3. 확인 버튼을 눌렀을 때의 동작 정의
  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm(); // 전달받은 함수가 있으면 실행 (예: 삭제 로직, 페이지 이동)
    } else {
      onClose(); // 따로 함수가 없으면 그냥 알림창 닫기
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal Card */}
          <motion.div
            className="relative bg-white w-full max-w-sm sm:max-w-md rounded-xl shadow-2xl overflow-hidden z-10 dark:bg-zinc-900"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            {/* Header Graphic */}
            <div
              className={`h-32 bg-gradient-to-br ${gradients[type]} relative overflow-hidden flex items-center justify-center`}
            >
              <div className="absolute inset-0 bg-white/20 blur-xl rounded-full scale-150 transform -translate-y-1/2" />
              <div className="relative bg-white p-4 rounded-full shadow-lg dark:bg-zinc-900">
                {icons[type]}
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {title && (
                <h3 className="text-lg sm:text-xl font-extrabold text-gray-800 mb-2 text-center dark:text-zinc-400">
                  {title}
                </h3>
              )}
              <p className="text-base sm:text-lg text-gray-700 font-medium leading-relaxed mb-8 text-center whitespace-pre-wrap dark:text-zinc-500 tracking-tighter">
                {message}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-3 px-15">
                {/* 4. showCancel이 true일 때만 취소 버튼 등장 */}
                {showCancel && (
                  <motion.button
                    onClick={onClose}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-xl transition-all dark:bg-zinc-700 dark:hover:bg-zinc-600 dark:text-zinc-200 cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {cancelText}
                  </motion.button>
                )}

                {/* 확인 버튼 */}
                <motion.button
                  onClick={handleConfirm}
                  className={`flex-1 text-slate-700 font-medium py-4 rounded-lg transition-all shadow-xl bg-slate-200 hover:bg-slate-300 hover:opacity-90 cursor-pointer dark:text-zinc-800`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {confirmText}
                </motion.button>
              </div>
            </div>

            {/* Close Icon */}
            {/* <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button> */}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
