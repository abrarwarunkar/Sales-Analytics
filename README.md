# 📊 Real-Time Sales Analytics Dashboard

A stunning, real-time sales analytics dashboard built with **React**, **Vite**, **Tailwind CSS v4**, and **Recharts**. It provides a fully client-side platform to upload raw sales CSV files, dynamically map data columns, and instantly generate powerful visualizations, KPI metrics, and customer segmentations.

## ✨ Features

- **📂 Seamless CSV Upload & Parsing:** Drag and drop any sales CSV. Powered by PapaParse, it handles large datasets directly in the browser.
- **🤖 Smart Column Detection:** The app automatically attempts to identify critical columns (`Date`, `Revenue`, `Product`, `Region`, `Customer ID`, etc.). You can easily configure and remap columns on the fly if the CSV has a custom format.
- **📈 Interactive Data Visualization:** 
  - Revenue timeline charts with trend analysis.
  - Top products bar charts.
  - Interactive charts that support cross-filtering. Click a specific product or region to instantly filter the entire dashboard!
- **🧠 Customer Segmentation (RFM Analysis):** Automatically clusters your customers into actionable segments (e.g., VIPs, Loyal, At-Risk, New) using Recency, Frequency, and Monetary value algorithms.
- **📅 Advanced Filtering:** Filter your data by custom date ranges and compare KPIs against prior periods dynamically.
- **💡 AI Insights & Metric Cards:** Aggregated live insights highlighting top metrics like total revenue, average order value, conversion/volume, and segmented performance.
- **🌓 Gorgeous UI & Dark Mode:** A premium user experience featuring subtle micro-animations, glassmorphism styles, hover effects, and full toggleable dark/light mode optimization.

## 🛠️ Technology Stack

- **Framework:** React 19 + Vite 8
- **Styling:** Tailwind CSS (v4) + Vanilla CSS (`App.css` / `index.css`)
- **Charting:** [Recharts](https://recharts.org/)
- **Data Parsing:** [PapaParse](https://www.papaparse.com/)
- **Icons:** Heroicons (SVG)

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository** (if applicable) or navigate directly to the project directory:
   ```bash
   cd "Real Time Sales Analytics"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open the app view:**  
   Vite will log a local host URL (typically `http://localhost:5173`). Open it in your browser.

### Building for Production

To create a production-ready optimized build:

```bash
npm run build
```

You can preview the built production app by running:
```bash
npm run preview
```

## 📊 How to Use the App

1. **Start Analysis:** Once the app is loaded, click the upload area or simply drag and drop a `.csv` file into the primary zone.
2. **Sample Data:** Don't have data on hand? Click the **"Load Sample Data"** button to populate the dashboard with realistic dummy data instantly.
3. **Remap Columns:** If your CSV headers aren't automatically recognized, use the **"Remap columns"** button at the top to tell the app which spreadsheet columns correspond to Date, Revenue, Product, etc.
4. **Interactive Drill-downs:** Click on bars within the Product Chart or sectors within the Region/Segment charts to filter all KPIs and trend lines to just those specifics.
5. **Exporting Analysis:** The **"Export"** button allows you to download the filtered snapshot of your data at any time.

## 🤝 Contributing
Feel free to open issues or submit PRs if you want to expand the data analysis capabilities. You can add more granular charts, integrate external database connections, or enhance the AI insight panels!

---
*Built with ❤️ for real-time data insights.*
