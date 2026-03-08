import { CheckCircle, Download, ArrowLeft } from 'lucide-react';

const SuccessScreen = () => {
  return (
    <div className="step-card flex flex-col items-center text-center py-12 px-6">
      <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mb-6">
        <CheckCircle className="w-12 h-12 text-success" />
      </div>

      <h2 className="font-heading text-2xl font-bold text-foreground mb-3">
        Registration Submitted Successfully!
      </h2>

      <p className="text-muted-foreground max-w-md mb-8">
        Your hospital has been registered on <span className="font-semibold text-foreground">Sanjeevani</span>. Our team will verify your license within <span className="font-semibold text-saffron">48 hours</span>. You will receive a confirmation email once your account is activated.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <button className="btn-primary">
          <Download className="w-4 h-4" />
          Download Confirmation PDF
        </button>
        <button onClick={() => window.location.reload()} className="btn-outline">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
      </div>

      <div className="mt-10 p-4 rounded-lg bg-accent/50 border border-primary/10 max-w-md">
        <p className="text-xs text-muted-foreground">
          📧 A copy of your registration details has been sent to your admin email. For any queries, contact us at <span className="text-primary font-medium">support@sanjeevani.health</span>
        </p>
      </div>
    </div>
  );
};

export default SuccessScreen;
