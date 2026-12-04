'use client';

import {
  motion,
  AnimatePresence,
  type TargetAndTransition,
} from 'framer-motion';
import { createContext, type CSSProperties, useEffect, useState } from 'react';
import { X, Check, AlertTriangle, Info, XCircle } from 'lucide-react';

// types/dialog.ts
export interface DialogRef {
  open: (options?: DialogProps) => void;
  close: () => void;
}

export type DialogAnimationTypes =
  | 'popIn'
  | 'springPop'
  | 'backdropZoom'
  | 'flip3D'
  | 'skewSlide'
  | 'glassBlur'
  | 'skyDrop'
  | 'morphSlide'
  | 'quantumFold'
  | 'prismBreak'
  | 'liquidFloat'
  | 'dimensionRip';

export type DialogTypes =
  | 'success'
  | 'confirm'
  | 'error'
  | 'alert'
  | 'info'
  | 'warning';

interface AnimationConfig {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  exit: TargetAndTransition;
}

export const animations: Record<DialogAnimationTypes, AnimationConfig> = {
  popIn: {
    initial: {
      scale: 0.95,
      opacity: 0,
      y: 20,
    },
    animate: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 25,
        duration: 0.3,
      },
    },
    exit: {
      scale: 0.95,
      opacity: 0,
      y: 20,
      transition: {
        duration: 0.2,
      },
    },
  },
  springPop: {
    initial: {
      y: 100,
      opacity: 0,
      scale: 0.2,
      rotateX: 20,
      filter: 'blur(8px)',
    },
    animate: {
      y: 0,
      opacity: 1,
      scale: 1,
      rotateX: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring',
        stiffness: 200,
        damping: 15,
        mass: 0.5,
        velocity: 2,
      },
    },
    exit: {
      y: 100,
      scale: 0.2,
      opacity: 0,
      filter: 'blur(4px)',
      transition: {
        duration: 0.4,
        ease: 'easeIn',
      },
    },
  },
  backdropZoom: {
    initial: { scale: 1.3, opacity: 0, filter: 'blur(10px)' },
    animate: {
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
      transition: {
        duration: 0.8,
        type: 'spring',
        stiffness: 200,
        ease: 'easeInOut',
      },
    },
    exit: {
      scale: 0.95,
      opacity: 0,
      filter: 'blur(4px)',
      transition: { duration: 0.3, ease: 'easeIn' },
    },
  },
  flip3D: {
    initial: {
      rotateY: -180,
      opacity: 0,
      scale: 0.8,
      filter: 'brightness(0.5)',
    },
    animate: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
      filter: 'brightness(1)',
      transition: {
        duration: 0.8,
        ease: [0.68, -0.55, 0.265, 1.55],
        times: [0, 0.6, 1],
      },
    },
    exit: {
      rotateY: 180,
      opacity: 0,
      scale: 0.8,
      filter: 'brightness(0.5)',
      transition: { duration: 0.5, ease: 'easeIn' },
    },
  },
  skewSlide: {
    initial: {
      skewY: -30,
      skewX: -30,
      scale: 0.2,
      y: -400,
      x: -300,
      opacity: 0,
      rotateZ: -15,
      filter: 'blur(8px) brightness(0.3)',
    },
    animate: {
      skewY: [30, -5, 0],
      skewX: [30, -5, 0],
      scale: [0.2, 1.1, 1],
      y: [-400, 20, 0],
      x: [-300, 15, 0],
      opacity: [0, 0.7, 1],
      rotateZ: [-15, 2, 0],
      filter: 'blur(0px) brightness(1)',
      transition: {
        duration: 1.2,
        ease: [0.68, -0.55, 0.265, 1.55],
        times: [0, 0.7, 1],
      },
    },
    exit: {
      skewY: 30,
      skewX: 30,
      scale: 0.2,
      y: -300,
      x: 400,
      opacity: 0,
      rotateZ: 15,
      filter: 'blur(6px)',
      transition: { duration: 0.6, ease: 'easeIn' },
    },
  },
  glassBlur: {
    initial: {
      opacity: 0,
      scale: 0.95,
      filter: 'blur(20px) saturate(1.5)',
      backdropFilter: 'blur(0px)',
    },
    animate: {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px) saturate(1)',
      backdropFilter: 'blur(20px)',
      transition: {
        duration: 0.8,
        ease: 'easeOut',
        filter: { duration: 1 },
      },
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      filter: 'blur(10px)',
      transition: { duration: 0.4, ease: 'easeIn' },
    },
  },
  skyDrop: {
    initial: {
      y: -500,
      opacity: 0,
      scale: 0.7,
      rotateX: -45,
      filter: 'blur(10px)',
    },
    animate: {
      y: [0, 15, 0],
      opacity: [0, 0.8, 1],
      scale: [0.7, 1.05, 1],
      rotateX: [-45, 5, 0],
      filter: 'blur(0px)',
      transition: {
        duration: 1,
        ease: [0.34, 1.56, 0.64, 1],
        times: [0, 0.6, 1],
      },
    },
    exit: {
      y: -400,
      opacity: 0,
      scale: 0.8,
      rotateX: -30,
      filter: 'blur(6px)',
      transition: { duration: 0.5, ease: 'easeIn' },
    },
  },
  // NEW PREMIUM ANIMATIONS
  morphSlide: {
    initial: {
      scale: 0.3,
      opacity: 0,
      x: -200,
      rotateZ: -45,
      borderRadius: '50%',
      filter: 'blur(15px) hue-rotate(180deg)',
    },
    animate: {
      scale: [0.3, 1.2, 1],
      opacity: [0, 0.6, 1],
      x: [-200, 30, 0],
      rotateZ: [-45, 10, 0],
      borderRadius: ['50%', '20%', '12px'],
      filter: 'blur(0px) hue-rotate(0deg)',
      transition: {
        duration: 1.5,
        ease: [0.68, -0.55, 0.265, 1.55],
        times: [0, 0.6, 1],
      },
    },
    exit: {
      scale: 0.4,
      opacity: 0,
      x: 200,
      rotateZ: 45,
      borderRadius: '50%',
      filter: 'blur(10px)',
      transition: { duration: 0.8, ease: 'easeIn' },
    },
  },
  quantumFold: {
    initial: {
      scaleX: 0,
      scaleY: 1.5,
      opacity: 0,
      rotateY: 90,
      rotateX: 45,
      filter: 'brightness(2) contrast(0.5) blur(10px)',
    },
    animate: {
      scaleX: [0, 1.3, 1],
      scaleY: [1.5, 0.8, 1],
      opacity: [0, 0.4, 1],
      rotateY: [90, -15, 0],
      rotateX: [45, -10, 0],
      filter: 'brightness(1) contrast(1) blur(0px)',
      transition: {
        duration: 1.3,
        ease: [0.68, -0.55, 0.265, 1.55],
        times: [0, 0.5, 1],
      },
    },
    exit: {
      scaleX: 0,
      scaleY: 1.5,
      opacity: 0,
      rotateY: -90,
      filter: 'blur(8px)',
      transition: { duration: 0.6, ease: 'easeIn' },
    },
  },
  prismBreak: {
    initial: {
      scale: 0.1,
      opacity: 0,
      rotateX: 180,
      rotateY: 180,
      rotateZ: 180,
      filter: 'blur(20px) saturate(3) hue-rotate(90deg)',
    },
    animate: {
      scale: [0.1, 1.4, 1],
      opacity: [0, 0.3, 1],
      rotateX: [180, -20, 0],
      rotateY: [180, 20, 0],
      rotateZ: [180, -10, 0],
      filter: 'blur(0px) saturate(1) hue-rotate(0deg)',
      transition: {
        duration: 1.8,
        ease: [0.68, -0.55, 0.265, 1.55],
        times: [0, 0.4, 1],
      },
    },
    exit: {
      scale: 0.2,
      opacity: 0,
      rotateX: -90,
      rotateY: 90,
      rotateZ: 45,
      filter: 'blur(15px)',
      transition: { duration: 0.8, ease: 'easeIn' },
    },
  },
  liquidFloat: {
    initial: {
      scale: 0.6,
      opacity: 0,
      y: 100,
      borderRadius: '50%',
      filter: 'blur(12px)',
    },
    animate: {
      scale: [0.6, 1.1, 0.95, 1.02, 1],
      opacity: [0, 0.7, 0.9, 1, 1],
      y: [100, -20, 10, -5, 0],
      borderRadius: ['50%', '30%', '20%', '15%', '12px'],
      filter: 'blur(0px)',
      transition: {
        duration: 2,
        ease: 'easeOut',
        times: [0, 0.3, 0.6, 0.8, 1],
      },
    },
    exit: {
      scale: 0.7,
      opacity: 0,
      y: -50,
      borderRadius: '50%',
      filter: 'blur(8px)',
      transition: { duration: 0.6, ease: 'easeIn' },
    },
  },
  dimensionRip: {
    initial: {
      scaleX: 0.1,
      scaleY: 2,
      opacity: 0,
      rotateZ: 45,
      skewX: 30,
      filter: 'blur(20px) brightness(3) contrast(2)',
    },
    animate: {
      scaleX: [0.1, 2, 1],
      scaleY: [2, 0.5, 1],
      opacity: [0, 0.5, 1],
      rotateZ: [45, -10, 0],
      skewX: [30, -5, 0],
      filter: 'blur(0px) brightness(1) contrast(1)',
      transition: {
        duration: 1.4,
        ease: [0.68, -0.55, 0.265, 1.55],
        times: [0, 0.4, 1],
      },
    },
    exit: {
      scaleX: 0.1,
      scaleY: 2,
      opacity: 0,
      rotateZ: -45,
      skewX: -30,
      filter: 'blur(15px)',
      transition: { duration: 0.7, ease: 'easeIn' },
    },
  },
};

interface DialogProps {
  animationKey?: DialogAnimationTypes;
  confirmationCallBack?: (confirm: boolean) => void;
  dialogType?: DialogTypes;
  title?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  headerStyles?: CSSProperties;
  children?: React.ReactNode;
  defaultButtons?: boolean;
  content?: string;
  showCloseButton?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const typeConfig = {
  success: {
    icon: Check,
    iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  confirm: {
    icon: AlertTriangle,
    iconBg: 'bg-destructive/10 border-destructive/20',
    iconColor: 'text-destructive',
  },
  error: {
    icon: XCircle,
    iconBg: 'bg-destructive/10 border-destructive/20',
    iconColor: 'text-destructive',
  },
  alert: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-500/10 border-amber-500/20',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    icon: Info,
    iconBg: 'bg-primary/10 border-primary/20',
    iconColor: 'text-primary',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-500/10 border-amber-500/20',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
};

const sizeConfig = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

export interface DialogContextType {
  openDialog: (opts: DialogProps) => void;
  closeDialog: () => void;
}

export const DialogContext = createContext<DialogContextType | undefined>(
  undefined,
) as React.Context<DialogContextType>;
export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<DialogProps>({
    dialogType: 'alert',
    title: 'Default Title',
  });

  const openDialog = (opts: DialogProps) => {
    const finalOptions: DialogProps = {
      animationKey: 'popIn',
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      defaultButtons: false,
      showCloseButton: true,
      size: 'md',
      ...opts,
    };
    setOptions(finalOptions);
    setIsOpen(true);
  };

  const closeDialog = () => {
    setIsOpen(false);
  };

  const handleClose = (confirm = false) => {
    setIsOpen(false);
    if (options?.dialogType === 'confirm' && options?.confirmationCallBack) {
      options?.confirmationCallBack(confirm);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const anim = animations[options?.animationKey || 'popIn'];
  const config = typeConfig[options?.dialogType || 'alert'];
  const IconComponent = config.icon;

  return (
    <DialogContext.Provider value={{ openDialog, closeDialog }}>
      {children}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 dark:bg-black/60 bg-white/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleClose(false)}
            />

            {/* Subtle animated background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 animate-pulse" />
            </div>

            <motion.div
              className={`
                relative bg-card text-card-foreground rounded-2xl shadow-2xl 
                ${sizeConfig[options?.size || 'md']} w-full max-h-[85vh] 
                flex flex-col border border-border overflow-hidden
              `}
              style={{ transformStyle: 'preserve-3d' }}
              {...anim}
            >
              {/* Clean Modal Header */}
              <div
                className="flex items-center justify-between gap-3 px-6 py-4 border-b border-border bg-card text-card-foreground shrink-0"
                style={options?.headerStyles}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex items-center justify-center w-9 h-9 rounded-xl border shrink-0 ${config.iconBg}`}
                  >
                    <IconComponent className={`h-4 w-4 ${config.iconColor}`} />
                  </div>
                  <h2 className="text-base font-bold text-foreground truncate">
                    {options?.title}
                  </h2>
                </div>

                {options?.showCloseButton && (
                  <button
                    type="button"
                    onClick={() => handleClose(false)}
                    aria-label="Close dialog"
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Content Area */}
              <div className="px-6 py-5 flex-1 overflow-y-auto">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  {options?.children ?? (
                    <p className="text-sm text-muted-foreground leading-relaxed m-0">
                      {options?.content}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Footer */}
              {!options?.defaultButtons && (
                <div className="flex items-center justify-end gap-2.5 px-6 pb-5 pt-1">
                  {(options?.dialogType === 'confirm' ||
                    !!options?.confirmationCallBack) && (
                    <motion.button
                      type="button"
                      onClick={() => handleClose(true)}
                      className={`
                        relative px-5 py-2.5 text-sm font-semibold rounded-xl
                        shadow-sm transition-colors flex items-center gap-2
                        focus:outline-none focus:ring-2 focus:ring-ring
                        ${
                          options?.dialogType === 'confirm'
                            ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                            : 'bg-primary text-primary-foreground hover:bg-primary/90'
                        }
                      `}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Check className="h-4 w-4" />
                      <span>{options?.confirmButtonText || 'Confirm'}</span>
                    </motion.button>
                  )}

                  <motion.button
                    type="button"
                    onClick={() => handleClose(false)}
                    className="
                      relative px-5 py-2.5 text-sm font-medium rounded-xl
                      border border-border bg-background text-foreground hover:bg-muted
                      transition-colors flex items-center gap-2
                      focus:outline-none focus:ring-2 focus:ring-ring
                    "
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <X className="h-4 w-4" />
                    <span>{options?.cancelButtonText || 'Cancel'}</span>
                  </motion.button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DialogContext.Provider>
  );
};
