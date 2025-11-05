/**
 * Modal/Dialog Component
 *
 * A comprehensive modal component built on Radix UI Dialog for accessibility.
 * Provides various sizes, styles, and composition patterns.
 */

import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../design-system/utils';
import { Flex, Text, Heading } from '../../design-system/primitives';

// ====================================================================
// MODAL VARIANTS
// ====================================================================

const modalOverlayVariants = cva(
  "fixed inset-0 z-50 transition-all duration-300",
  {
    variants: {
      variant: {
        default: "bg-black/50 backdrop-blur-sm",
        dark: "bg-black/70 backdrop-blur-md",
        light: "bg-black/30 backdrop-blur-sm",
        blur: "bg-white/20 backdrop-blur-lg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const modalContentVariants = cva(
  "fixed z-50 grid w-full gap-4 rounded-lg border bg-white p-6 shadow-xl transition-all duration-300 focus:outline-none",
  {
    variants: {
      size: {
        xs: "max-w-xs",
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
        "2xl": "max-w-2xl",
        "3xl": "max-w-3xl",
        "4xl": "max-w-4xl",
        "5xl": "max-w-5xl",
        "6xl": "max-w-6xl",
        "7xl": "max-w-7xl",
        full: "max-w-[95vw]",
      },
      position: {
        center: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
        top: "left-1/2 top-[10%] -translate-x-1/2",
        bottom: "left-1/2 bottom-[10%] -translate-x-1/2",
      },
      variant: {
        default: "border-neutral-200",
        elevated: "border-transparent shadow-2xl",
        minimal: "border-neutral-100 shadow-lg",
      },
    },
    defaultVariants: {
      size: "md",
      position: "center",
      variant: "default",
    },
  }
);

const modalHeaderVariants = cva(
  "flex flex-col space-y-1.5 text-center sm:text-left",
  {
    variants: {
      size: {
        sm: "pb-4",
        md: "pb-6",
        lg: "pb-8",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const modalFooterVariants = cva(
  "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
  {
    variants: {
      size: {
        sm: "pt-4 gap-2",
        md: "pt-6 gap-3",
        lg: "pt-8 gap-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

// ====================================================================
// MODAL INTERFACES
// ====================================================================

export interface ModalProps extends Dialog.DialogProps {
  children: React.ReactNode;
}

export interface ModalTriggerProps extends Dialog.DialogTriggerProps {
  asChild?: boolean;
}

export interface ModalContentProps
  extends Omit<Dialog.DialogContentProps, 'className'>,
    VariantProps<typeof modalContentVariants> {
  className?: string;
  overlayClassName?: string;
  overlayVariant?: VariantProps<typeof modalOverlayVariants>['variant'];
  showCloseButton?: boolean;
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
}

export interface ModalHeaderProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof modalHeaderVariants> {
  children: React.ReactNode;
}

export interface ModalTitleProps extends Dialog.DialogTitleProps {
  children: React.ReactNode;
}

export interface ModalDescriptionProps extends Dialog.DialogDescriptionProps {
  children: React.ReactNode;
}

export interface ModalFooterProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof modalFooterVariants> {
  children: React.ReactNode;
}

// ====================================================================
// MODAL COMPONENTS
// ====================================================================

/**
 * Modal - Root modal component
 */
export const Modal: React.FC<ModalProps> = ({ children, ...props }) => {
  return <Dialog.Root {...props}>{children}</Dialog.Root>;
};

/**
 * ModalTrigger - Trigger element for opening modal
 */
export const ModalTrigger = React.forwardRef<
  React.ElementRef<typeof Dialog.Trigger>,
  ModalTriggerProps
>(({ className, asChild = false, ...props }, ref) => (
  <Dialog.Trigger ref={ref} asChild={asChild} className={className} {...props} />
));
ModalTrigger.displayName = 'ModalTrigger';

/**
 * ModalContent - Main modal content container
 */
export const ModalContent = React.forwardRef<
  React.ElementRef<typeof Dialog.Content>,
  ModalContentProps
>(
  (
    {
      className,
      overlayClassName,
      overlayVariant = 'default',
      size,
      position,
      variant,
      showCloseButton = true,
      closeOnOutsideClick = true,
      closeOnEscape = true,
      children,
      ...props
    },
    ref
  ) => (
    <Dialog.Portal>
      <Dialog.Overlay
        className={cn(modalOverlayVariants({ variant: overlayVariant }), overlayClassName)}
      />
      <Dialog.Content
        ref={ref}
        className={cn(modalContentVariants({ size, position, variant }), className)}
        onPointerDownOutside={closeOnOutsideClick ? undefined : (e) => e.preventDefault()}
        onEscapeKeyDown={closeOnEscape ? undefined : (e) => e.preventDefault()}
        {...props}
      >
        {children}
        {showCloseButton && (
          <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            <span className="sr-only">Close</span>
          </Dialog.Close>
        )}
      </Dialog.Content>
    </Dialog.Portal>
  )
);
ModalContent.displayName = 'ModalContent';

/**
 * ModalHeader - Header section with title and description
 */
export const ModalHeader = React.forwardRef<HTMLDivElement, ModalHeaderProps>(
  ({ className, size, children, ...props }, ref) => (
    <div ref={ref} className={cn(modalHeaderVariants({ size }), className)} {...props}>
      {children}
    </div>
  )
);
ModalHeader.displayName = 'ModalHeader';

/**
 * ModalTitle - Modal title
 */
export const ModalTitle = React.forwardRef<
  React.ElementRef<typeof Dialog.Title>,
  ModalTitleProps
>(({ className, children, ...props }, ref) => (
  <Dialog.Title
    ref={ref}
    className={cn("text-lg font-semibold leading-none tracking-tight", className)}
    {...props}
  >
    {children}
  </Dialog.Title>
));
ModalTitle.displayName = 'ModalTitle';

/**
 * ModalDescription - Modal description
 */
export const ModalDescription = React.forwardRef<
  React.ElementRef<typeof Dialog.Description>,
  ModalDescriptionProps
>(({ className, children, ...props }, ref) => (
  <Dialog.Description
    ref={ref}
    className={cn("text-sm text-neutral-600", className)}
    {...props}
  >
    {children}
  </Dialog.Description>
));
ModalDescription.displayName = 'ModalDescription';

/**
 * ModalBody - Main content area
 */
export const ModalBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex-1", className)} {...props} />
));
ModalBody.displayName = 'ModalBody';

/**
 * ModalFooter - Footer section for actions
 */
export const ModalFooter = React.forwardRef<HTMLDivElement, ModalFooterProps>(
  ({ className, size, children, ...props }, ref) => (
    <div ref={ref} className={cn(modalFooterVariants({ size }), className)} {...props}>
      {children}
    </div>
  )
);
ModalFooter.displayName = 'ModalFooter';

/**
 * ModalClose - Close button component
 */
export const ModalClose = React.forwardRef<
  React.ElementRef<typeof Dialog.Close>,
  React.ComponentPropsWithoutRef<typeof Dialog.Close>
>(({ className, ...props }, ref) => (
  <Dialog.Close
    ref={ref}
    className={cn(
      "inline-flex h-10 items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
ModalClose.displayName = 'ModalClose';

// ====================================================================
// SPECIALIZED MODAL COMPONENTS
// ====================================================================

/**
 * ConfirmModal - Pre-built confirmation modal
 */
export interface ConfirmModalProps extends Omit<ModalProps, 'children'> {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive';
  onConfirm?: () => void;
  onCancel?: () => void;
  loading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
  onConfirm,
  onCancel,
  loading = false,
  ...modalProps
}) => {
  return (
    <Modal {...modalProps}>
      <ModalContent size="sm">
        <ModalHeader>
          <ModalTitle>{title}</ModalTitle>
          <ModalDescription>{description}</ModalDescription>
        </ModalHeader>

        <ModalFooter>
          <ModalClose asChild>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-10 items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              {cancelText}
            </button>
          </ModalClose>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
              variant === 'destructive'
                ? "bg-error-600 hover:bg-error-700 focus:ring-error-500"
                : "bg-primary-600 hover:bg-primary-700 focus:ring-primary-500"
            )}
          >
            {loading && (
              <svg
                className="mr-2 h-4 w-4 animate-spin"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            )}
            {confirmText}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

/**
 * AlertModal - Pre-built alert modal
 */
export interface AlertModalProps extends Omit<ModalProps, 'children'> {
  title: string;
  description: string;
  variant?: 'info' | 'warning' | 'error' | 'success';
  actionText?: string;
  onAction?: () => void;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  title,
  description,
  variant = 'info',
  actionText = 'OK',
  onAction,
  ...modalProps
}) => {
  const getIcon = () => {
    switch (variant) {
      case 'success':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'error':
        return '❌';
      default:
        return 'ℹ️';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'success':
        return 'text-success-600';
      case 'warning':
        return 'text-warning-600';
      case 'error':
        return 'text-error-600';
      default:
        return 'text-info-600';
    }
  };

  return (
    <Modal {...modalProps}>
      <ModalContent size="sm">
        <ModalHeader>
          <Flex align="center" gap={3}>
            <span className={cn("text-2xl", getVariantClasses())}>
              {getIcon()}
            </span>
            <div>
              <ModalTitle>{title}</ModalTitle>
              <ModalDescription>{description}</ModalDescription>
            </div>
          </Flex>
        </ModalHeader>

        <ModalFooter>
          <ModalClose asChild>
            <button
              type="button"
              onClick={onAction}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              {actionText}
            </button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

// ====================================================================
// EXPORTS
// ====================================================================

export {
  modalOverlayVariants,
  modalContentVariants,
  modalHeaderVariants,
  modalFooterVariants,
};