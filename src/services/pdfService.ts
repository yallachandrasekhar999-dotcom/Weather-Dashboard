import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function exportWeatherReportPDF(cityName: string, elementId: string, isDarkMode: boolean): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found.`);
  }

  // Set loading styles temporarily if needed, though html2canvas works on live DOM
  try {
    // Generate Canvas
    const canvas = await html2canvas(element, {
      scale: 2, // higher resolution
      useCORS: true,
      backgroundColor: isDarkMode ? '#0A0A0A' : '#F8F9FA',
      logging: false,
      onclone: (clonedDoc) => {
        // We can modify the cloned DOM layout here if we need to remove print buttons
        const actionBtn = clonedDoc.getElementById('pdf-exclude-actions');
        if (actionBtn) {
          actionBtn.style.display = 'none';
        }
      }
    });

    const imgData = canvas.toDataURL('image/png');
    
    // Create jsPDF instance
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210; // A4 width in mm
    const pageHeight = 295; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    // Add image, splitting into pages if the dashboard height exceeds A4 height
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    const dateStr = new Date().toISOString().split('T')[0];
    pdf.save(`AuraWeather_Report_${cityName}_${dateStr}.pdf`);
  } catch (error) {
    console.error('Failed to generate PDF:', error);
    throw new Error('PDF Generation failed. Please try again.');
  }
}
