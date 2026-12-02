const Svg = ({ className = "w-5 h-5", children }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
);

const path = (d) => <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />;

export const UploadIcon = (props) => (
  <Svg {...props}>{path("M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12")}</Svg>
);
export const FilesIcon = (props) => (
  <Svg {...props}>
    {path("M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z")}
  </Svg>
);
export const CheckIcon = (props) => <Svg {...props}>{path("M5 13l4 4L19 7")}</Svg>;
export const CloseIcon = (props) => <Svg {...props}>{path("M6 18L18 6M6 6l12 12")}</Svg>;
export const AlertIcon = (props) => (
  <Svg {...props}>{path("M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z")}</Svg>
);
export const ExternalIcon = (props) => (
  <Svg {...props}>{path("M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14")}</Svg>
);
export const CopyIcon = (props) => (
  <Svg {...props}>
    {path("M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z")}
  </Svg>
);

export const RefreshIcon = (props) => (
  <Svg {...props}>
    {path("M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15")}
  </Svg>
);
export const WalletIcon = (props) => (
  <Svg {...props}>
    {path("M3 7a2 2 0 012-2h12a2 2 0 012 2v1h-5a3 3 0 000 6h5v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm16 3h-5a1 1 0 000 2h5v-2z")}
  </Svg>
);

export const Spinner =({ className = "w-5 h-5", color = "border-white/30 border-t-white" }) => (
  <div className={`${className} ${color} border-2 rounded-full animate-spin`} />
);
