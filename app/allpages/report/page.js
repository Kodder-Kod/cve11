"use client"

import { useState, useMemo  } from "react";
import items from "@/app/data/items"
import { TbXboxX } from "react-icons/tb";
import { TiTick } from "react-icons/ti";
import { FaDollarSign, FaBox, FaTags, FaUsers } from 'react-icons/fa';
import {
    Line,
    Pie,
    Bar,
} from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    BarElement,
} from "chart.js";
import { useUserCart } from "@/app/componets/zustand/cart";
import { useUserEmployee, useUserEmployeeTotal } from "@/app/componets/zustand/employees";
import { useUserID } from "@/app/componets/zustand/profile";
import { useUserTheme } from "@/app/componets/zustand/theme";
import { useUserCategoriesTotal } from "@/app/componets/zustand/categories";
import { useUserItemsTotal } from "@/app/componets/zustand/items";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    BarElement
);
import { FaCashRegister, FaShoppingCart, FaBoxOpen, FaChartLine } from "react-icons/fa";


const Reports = () => {

    //Zustand
    const employeeTotal = useUserEmployeeTotal((state) => state.userEmployeeTotal)
    const categoriesTotal = useUserCategoriesTotal((state) => state.userCategoriesTotal)
    const itemsTotal = useUserItemsTotal((state) => state.userItemsTotal)
    const cart = useUserCart((state) => state.userCart)
    const theme = useUserTheme((state) => state.userTheme)

    const [filteredCart, setFilteredCart] = useState()


    //// Sales labels
    const [totalSales, setTotalSales] = useState(null)



    //// Auto Modals
    const [cartModal, setCartModal] = useState(false);
    const [timeModal, setTimeModal] = useState(false);


    const cartModalFun = () => {
        setCartModal(true);
        setTimeout(() => setCartModal(false), 1500);
    };

    const timeModalFun = () => {
        setTimeModal(true);
        setTimeout(() => setTimeModal(false), 1500);
    };


    /////Date modal 
    const [dateModal, setDateModal] = useState(false)

    const DateModalFun = () => {

        setDateModal(false)
    }
    const DateModalFunBtn = () => setDateModal(true)


    const [activeTab, setActiveTab] = useState("day");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedWeek, setSelectedWeek] = useState("");
    const [selectedMonth, setSelectedMonth] = useState("");
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());


    // ===== TRANSACTIONS & AVERAGES =====
    const [transactionCount, setTransactionCount] = useState(0);
    const [averageSaleValue, setAverageSaleValue] = useState(0);
    const [employeeAvgSale, setEmployeeAvgSale] = useState({});
    const [employeeTransactions, setEmployeeTransactions] = useState({});

    // ===== SALES PER HOUR (SEPARATE GRAPH) =====
    const [dataSalesPerHour, setDataSalesPerHour] = useState({
        labels: Array.from({ length: 24 }, (_, i) =>
            i.toString().padStart(2, "0")
        ),
        datasets: [
            {
                label: "Sales per Hour",
                data: [],
                borderColor: "#8884d8",
                backgroundColor: "rgba(136, 132, 216, 0.5)",
            },
        ],
    });


    //// Initiate graphs 
    const [dataSalesOverTime, setDataSalesOverTime] = useState({
        labels: [],
        datasets: [
            {
                label: "Sales",
                data: [],
                borderColor: "#8884d8",
                backgroundColor: "rgba(136, 132, 216, 0.5)",
            },
        ],
    });
    const [dataEmployeeSales, setDataEmployeeSales] = useState({
        labels: [],
        datasets: [
            {
                label: "Sales",
                data: [],
                backgroundColor: ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"],
            },
        ],
    });
    const [itemSalesArray, setItemSalesArray] = useState([]);
    const [dataCategories, setDataCategories] = useState({
        labels: [],
        datasets: [
            {
                label: "Sales",
                data: [],
                backgroundColor: "#82ca9d",
            },
        ],
    });

    /// Cart filters 
    const filterByYear = (cart, selectedYear) => {
        const startOfYear = new Date(selectedYear, 0, 1).getTime();
        const endOfYear = new Date(selectedYear, 11, 31, 23, 59, 59, 999).getTime();

        return cart.filter((item) => item.Date >= startOfYear && item.Date <= endOfYear);
    };
    const filterByMonth = (cart, selectedYear, selectedMonth) => {
        // Convert to integer if it's a string, for proper date calculation
        selectedMonth = parseInt(selectedMonth.split("-")[1], 10); // Get the month part from YYYY-MM

        const startOfMonth = new Date(selectedYear, selectedMonth - 1, 1).getTime();
        const endOfMonth = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999).getTime();
        return cart.filter((item) => item.Date >= startOfMonth && item.Date <= endOfMonth);
    };
    const filterByWeek = (cart, selectedDate) => {

        // Parse the week-based date (e.g., "2025-W03")
        const [year, week] = selectedDate.split("-W").map(Number);

        // Get the first day of the year
        const firstDayOfYear = new Date(Date.UTC(year, 0, 1));
        const dayOfWeek = firstDayOfYear.getUTCDay(); // Day of the week for Jan 1 (0=Sunday, 1=Monday, ...)

        // Calculate the ISO week start (Monday)
        const firstISOWeekStart = new Date(Date.UTC(year, 0, 1 + ((dayOfWeek <= 4 ? -dayOfWeek + 1 : 8 - dayOfWeek))));

        // Calculate the start and end of the selected week
        const startOfWeek = new Date(firstISOWeekStart.getTime() + (week - 1) * 7 * 24 * 60 * 60 * 1000);
        const endOfWeek = new Date(startOfWeek.getTime() + 6 * 24 * 60 * 60 * 1000);

        startOfWeek.setUTCHours(0, 0, 0, 0);
        endOfWeek.setUTCHours(23, 59, 59, 999);

        // Filter the cart
        const filtered = cart.filter((item) => item.Date >= startOfWeek.getTime() && item.Date <= endOfWeek.getTime());
        return filtered;
    };
    const filterByDay = (cart, selectedDate) => {

        // Use UTC to avoid time zone issues
        const startOfDay = new Date(selectedDate).setUTCHours(0, 0, 0, 0);
        const endOfDay = new Date(selectedDate).setUTCHours(23, 59, 59, 999);
        const filtered = cart.filter((item) => {
            const itemDate = Number(item.Date); // Ensure Date is a number
            return itemDate >= startOfDay && itemDate <= endOfDay;
        });
        return filtered;
    };

    //// Reports functions
    const calculateAnalytics = (cart) => {
        let salesOverYear = new Array(12).fill(0);
        let salesOverMonth = new Array(5).fill(0);
        let salesOverWeek = new Array(7).fill(0);
        let salesOverDay = new Array(24).fill(0);

        let salesPerHour = new Array(24).fill(0);

        let employeeSales = {};
        let employeeTransactions = {};
        let employeeAvgSale = {};

        let itemSalesMap = {};
        let categorySales = {};

        let transactionCount = 0;
        let totalSalesLocal = 0;
        let label = [];

        cart.forEach((item) => {
            if (!item.Date || !item.EmployeeID || !item.Total || !item.Cart) return;

            const itemDate = new Date(item.Date);
            const itemMonth = itemDate.getMonth();
            const itemDay = itemDate.getDate();
            const itemDayOfWeek = itemDate.getDay();
            const itemHour = itemDate.getHours();

            transactionCount += 1;
            totalSalesLocal += item.Total;

            // ===== SALES OVER TIME (ACTIVE TAB) =====
            switch (activeTab) {
                case "year":
                    label = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                    salesOverYear[itemMonth] += item.Total;
                    break;

                case "month":
                    label = ["1", "2", "3", "4", "5"];
                    const weekIndex = Math.floor((itemDay - 1) / 7);
                    if (weekIndex < 5) salesOverMonth[weekIndex] += item.Total;
                    break;

                case "week":
                    label = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                    salesOverWeek[itemDayOfWeek] += item.Total;
                    break;

                case "day":
                    label = Array.from({ length: 24 }, (_, i) =>
                        i.toString().padStart(2, "0")
                    );
                    salesOverDay[itemHour] += item.Total;
                    break;
            }

            // ===== SALES PER HOUR (INDEPENDENT) =====
            salesPerHour[itemHour] += item.Total;

            // ===== EMPLOYEE METRICS =====
            employeeSales[item.EmployeeID] =
                (employeeSales[item.EmployeeID] || 0) + item.Total;

            employeeTransactions[item.EmployeeID] =
                (employeeTransactions[item.EmployeeID] || 0) + 1;

            // ===== ITEMS & CATEGORIES =====
            item.Cart.forEach(product => {
                const productTotal = product.stock * parseFloat(product.Price);

                if (itemSalesMap[product.Name]) {
                    itemSalesMap[product.Name].stock += product.stock;
                    itemSalesMap[product.Name].totalSales += productTotal;
                } else {
                    itemSalesMap[product.Name] = {
                        name: product.Name,
                        stock: product.stock,
                        totalSales: productTotal,
                    };
                }

                categorySales[product.Category] =
                    (categorySales[product.Category] || 0) + productTotal;
            });
        });

        // ===== AVERAGES =====
        Object.keys(employeeSales).forEach(emp => {
            employeeAvgSale[emp] =
                employeeSales[emp] / employeeTransactions[emp];
        });

        const averageSaleValue =
            transactionCount > 0 ? totalSalesLocal / transactionCount : 0;

        // ===== DATASETS =====
        return {
            dataSalesOverTime: {
                labels: label,
                datasets: [{
                    label: "Sales",
                    data:
                        activeTab === "day" ? salesOverDay :
                            activeTab === "week" ? salesOverWeek :
                                activeTab === "month" ? salesOverMonth :
                                    salesOverYear,
                }],
            },

            dataSalesPerHour: {
                labels: Array.from({ length: 24 }, (_, i) =>
                    i.toString().padStart(2, "0")
                ),
                datasets: [{
                    label: "Sales per Hour",
                    data: salesPerHour,
                }],
            },

            dataEmployeeSales: {
                labels: Object.keys(employeeSales),
                datasets: [{
                    label: "Sales",
                    data: Object.values(employeeSales),
                }],
            },

            dataCategories: {
                labels: Object.keys(categorySales),
                datasets: [{
                    label: "Sales",
                    data: Object.values(categorySales),
                }],
            },

            itemSales: Object.values(itemSalesMap),

            // NEW METRICS
            transactionCount,
            averageSaleValue,
            employeeAvgSale,
            employeeTransactions,
            totalSalesLocal,
        };
    };


    //// Report function control 
    const handleFilter = () => {

        if (cart) {

            if (selectedDate || selectedMonth || selectedWeek || selectedYear) {

                let filtered = [];
                switch (activeTab) {
                    case "day":
                        filtered = filterByDay(cart, selectedDate);
                        break;
                    case "week":
                        filtered = filterByWeek(cart, selectedWeek);
                        break;
                    case "month":
                        filtered = filterByMonth(cart, selectedYear, selectedMonth);
                        break;
                    case "year":
                        filtered = filterByYear(cart, selectedYear);
                        break;
                    default:
                        console.log("Invalid filter type");
                        return;
                }
                if (filtered.length === 0) {
                    setDateModal(false)
                    setFilteredCart(null)
                    cartModalFun()
                    console.log("No filtered data available.");
                    return;
                }
                setFilteredCart(filtered);

                const analyticsData = calculateAnalytics(filtered);
                setDataSalesOverTime(analyticsData.dataSalesOverTime);
                setDataEmployeeSales(analyticsData.dataEmployeeSales);
                setItemSalesArray(analyticsData.itemSales);
                setDataCategories(analyticsData.dataCategories);

                // NEW
                setTransactionCount(analyticsData.transactionCount);
                setAverageSaleValue(analyticsData.averageSaleValue);
                setEmployeeAvgSale(analyticsData.employeeAvgSale);
                setEmployeeTransactions(analyticsData.employeeTransactions);
                setDataSalesPerHour(analyticsData.dataSalesPerHour);

                // Total sales for overview
                setTotalSales(analyticsData.totalSalesLocal);

                console.log("Sales Over Time:", dataSalesOverTime);

                setDateModal(false);
            } else {
                setDateModal(false);
                timeModalFun()
            }


        } else {
            setDateModal(false);
            cartModalFun()
            console.log("no data in tye report page")
        }

        // Close the modal
    };

    /// Overview stats 

    const reportData = [
        {
            label: 'Total Sales',
            value: `KES ${totalSales?.toLocaleString() || 0}`,
            icon: <FaCashRegister className={`text-3xl ${theme === "Dark" ? "text-white" : "text-blue-600"}`} />,
        },
        {
            label: 'Transactions',
            value: transactionCount,
            icon: <FaShoppingCart className={`text-3xl ${theme === "Dark" ? "text-white" : "text-blue-600"}`} />,
        },
        {
            label: 'Average Sale',
            value: `KES ${averageSaleValue?.toFixed(2) || 0}`,
            icon: <FaChartLine className={`text-3xl ${theme === "Dark" ? "text-white" : "text-blue-600"}`} />,
        },
        {
            label: 'Products',
            value: itemsTotal,
            icon: <FaBoxOpen className={`text-3xl ${theme === "Dark" ? "text-white" : "text-blue-600"}`} />,
        },
        {
            label: 'Categories',
            value: categoriesTotal,
            icon: <FaTags className={`text-3xl ${theme === "Dark" ? "text-white" : "text-blue-600"}`} />,
        },
        {
            label: 'Employees',
            value: employeeTotal,
            icon: <FaUsers className={`text-3xl ${theme === "Dark" ? "text-white" : "text-blue-600"}`} />,
        },
    ];

    // Print the items table
    const handlePrint = () => {
        window.print();
    };

    // Download the items as a CSV file
    const handleDownload = () => {
        const csvContent =
            "data:text/csv;charset=utf-8," +
            items
                .map((item) => `${item.name},${item.category},${item.stock}`)
                .join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "items.csv");
        document.body.appendChild(link); // Required for FF
        link.click();
        document.body.removeChild(link);
    };


    const [activeGraph, setActiveGraph] = useState("time"); // "time" or "hour"
    const [activeView, setActiveView] = useState("pie"); // "pie" or "table"


    const [open, setOpen] = useState(false);
    const [openEmp, setOpenEmp] = useState(false);
    const [openCat, setOpenCat] = useState(false);
    const [openItem, setOpenItem] = useState(false);

    const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  // Sorting function
  const sortedItems = useMemo(() => {
    if (!sortConfig.key) return itemSalesArray;

    return [...itemSalesArray].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      // Handle strings case-insensitively
      if (typeof aValue === "string") aValue = aValue.toLowerCase();
      if (typeof bValue === "string") bValue = bValue.toLowerCase();

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [itemSalesArray, sortConfig]);

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };


    return (
        <div className="rounded">

            <section className={` p-4  max-w-7xl mx-auto rounded-xl

               ${theme === "Dark"
                    ? "text-white  "
                    : "bg-gray-200 text-black "
                }`}
            >
                {/* Summary Cards */}

                <h3 className="text-lg font-bold mb-4  ">
                    Summary Reports</h3>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 mb-4 ">
                    {reportData.map(({ label, value, icon, iconColor }) => (
                        <div key={label} className={` shadow p-5 rounded-xl flex items-center 
                          ${theme === "Dark"
                                ? " bg-[#132962]"
                                : " bg-white "
                            }`
                        }
                        >
                            <div className={`mr-4 ${iconColor}`}>
                                <span className="left-3 top-1/2 transform -translate-y-1/2 text-white">
                                    {icon}
                                </span>
                            </div>

                            <div className="ml-10"  >
                                <h3 className="text-md font-bold">{label}</h3>
                                <p className="text-xl font-bold">{value}</p>
                            </div>

                        </div>
                    ))}
                </div>

                <button
                    onClick={DateModalFunBtn}
                    className={` py-2 px-4 rounded  m-2
                    ${theme === "Dark"
                            ? " bg-blue-800 text-white hover:bg-blue-600"
                            : " bg-blue-600 text-white hover:bg-blue-800"
                        }`
                    }
                >
                    Choose Time
                </button>


                {/* Sales Over Time */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">

                    <div className={`col-span-2 shadow p-4 rounded-lg ${theme === "Dark" ? "bg-[#132962]" : "bg-white"}`}>

                        {/* Toggle Buttons */}
                        <div className="flex justify-between mb-4">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setActiveGraph("time")}
                                    className={`px-4 py-2 rounded-lg font-semibold ${activeGraph === "time" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}
                                >
                                    Sales Over Time
                                </button>
                                <button
                                    onClick={() => setActiveGraph("hour")}
                                    className={`px-4 py-2 rounded-lg font-semibold ${activeGraph === "hour" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}
                                >
                                    Sales Per Hour
                                </button>
                            </div>

                            {/* Export buttons (PDF/Excel) */}
                            <div className="relative">
                                <button
                                    onClick={() => setOpen((prev) => !prev)}
                                    className={`text-sm px-4 sm:py-2 py-1 rounded-lg ${theme === "Dark"
                                        ? "text-white bg-blue-800 hover:bg-blue-600"
                                        : "bg-blue-600 text-white hover:bg-blue-800"
                                        }`}
                                >
                                    Download ▾
                                </button>

                                {open && (
                                    <div
                                        className={`absolute mt-1 w-32 rounded-lg shadow z-10 ${theme === "Dark"
                                            ? "bg-slate-800 text-white"
                                            : "bg-white text-black"
                                            }`}
                                    >
                                        <button
                                            onClick={() => {

                                                setOpen(false);
                                            }}
                                            className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                        >
                                            Excel (.xlsx)
                                        </button>

                                        <button
                                            onClick={() => {

                                                setOpen(false);
                                            }}
                                            className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                        >
                                            PDF (.pdf)
                                        </button>
                                    </div>
                                )}
                            </div>


                        </div>

                        {/* Graphs */}
                        <div className="p-4 rounded-xl shadow">
                            {activeGraph === "time" && (
                                <>
                                    <h3 className="text-md font-bold mb-2">Sales Over Time</h3>
                                    <Line data={dataSalesOverTime} />
                                </>
                            )}
                            {activeGraph === "hour" && (
                                <>
                                    <h3 className="text-md font-bold mb-2">Sales Per Hour</h3>
                                    <Line data={dataSalesPerHour} />
                                </>
                            )}
                        </div>
                    </div>

                    {/* Employee Sales */}
                    <div
                        className={`col-span-1 shadow p-4 rounded-xl h-120 ${theme === "Dark" ? "bg-[#132962]" : "bg-white"}`}
                    >
                        {/* Toggle Buttons */}
                        <div className="flex justify-between mb-4">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setActiveView("pie")}
                                    className={`px-4 py-2 rounded-lg font-semibold ${activeView === "pie" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
                                        }`}
                                >
                                    Employee Sales
                                </button>
                                <button
                                    onClick={() => setActiveView("table")}
                                    className={`px-4 py-2 rounded-lg font-semibold ${activeView === "table" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
                                        }`}
                                >
                                    Employee Performance
                                </button>
                            </div>

                        </div>
                        <div className="relative mb-4">
                            <button
                                onClick={() => setOpenEmp((prev) => !prev)}
                                className={`text-sm px-4 sm:py-2 py-1 rounded-lg ${theme === "Dark"
                                    ? "text-white bg-blue-800 hover:bg-blue-600"
                                    : "bg-blue-600 text-white hover:bg-blue-800"
                                    }`}
                            >
                                Download ▾
                            </button>

                            {openEmp && (
                                <div
                                    className={`absolute mt-1 w-32 rounded-lg shadow z-10 ${theme === "Dark"
                                        ? "bg-slate-800 text-white"
                                        : "bg-white text-black"
                                        }`}
                                >
                                    <button
                                        onClick={() => {

                                            setOpenEmp(false);
                                        }}
                                        className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                    >
                                        Excel (.xlsx)
                                    </button>

                                    <button
                                        onClick={() => {

                                            setOpenEmp(false);
                                        }}
                                        className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                    >
                                        PDF (.pdf)
                                    </button>
                                </div>
                            )}
                        </div>


                        {/* Conditional Views */}
                        {activeView === "pie" && (
                            <div style={{ height: 300 }}>
                                <h3 className="text-md font-bold mb-4">Employee Sales</h3>
                                <Pie data={dataEmployeeSales} />
                            </div>
                        )}

                        {activeView === "table" && (
                            <div className="p-4 rounded-xl shadow overflow-x-auto">
                                <h3 className="font-semibold mb-2">Cashier Performance</h3>
                                <table className="min-w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left p-2">Cashier</th>
                                            <th className="text-left p-2">Transactions</th>
                                            <th className="text-left p-2">Avg Sale</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Object.keys(employeeTransactions).map((emp) => (
                                            <tr key={emp} className="border-b">
                                                <td className="p-2">{emp}</td>
                                                <td className="p-2">{employeeTransactions[emp]}</td>
                                                <td className="p-2">KES {employeeAvgSale[emp]?.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

                    {/* Sales by Categories */}
                    <div className={`shadow p-4 rounded-xl
                           ${theme === "Dark"
                            ? " bg-[#132962]"
                            : " bg-white "
                        }`}
                    >
                        <div>
                            <h3 className="text-md mb-4 flex justify-between items-center">
                                <span className=" font-bold">Sales by Categories</span>

                                {/* Right side: toggle + download */}
                                <div className="flex items-center gap-2">

                                    {/* Toggle Buttons */}


                                    {/* Download Button */}
                                    <div className="relative">
                                        <button
                                            onClick={() => setOpenCat((prev) => !prev)}
                                            className={`text-sm px-4 sm:py-2 py-1 rounded-lg ${theme === "Dark"
                                                    ? "text-white bg-blue-800 hover:bg-blue-600"
                                                    : "bg-blue-600 text-white hover:bg-blue-800"
                                                }`}
                                        >
                                            Download ▾
                                        </button>

                                        {openCat && (
                                            <div
                                                className={`absolute right-0 mt-1 w-32 rounded-lg shadow z-10 ${theme === "Dark" ? "bg-slate-800 text-white" : "bg-white text-black"
                                                    }`}
                                            >
                                                <button
                                                    onClick={() => setOpenCat(false)}
                                                    className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                                >
                                                    Excel (.xlsx)
                                                </button>
                                                <button
                                                    onClick={() => setOpenCat(false)}
                                                    className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                                >
                                                    PDF (.pdf)
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </h3>
                        </div>


                        <Bar data={dataCategories} />
                    </div>


                    {/* Sales by items */}
                    <div
                        className={`shadow p-4 rounded-xl overflow-y-auto h-96 ${theme === "Dark" ? "bg-[#132962]" : "bg-white"
                            }`}
                    >
                        {/* Title and buttons */}
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-md font-bold mb-0">Items Stats</h3>
                            <div className="relative ">
                                <button
                                    onClick={() => setOpenItem((prev) => !prev)}
                                    className={`text-sm px-4 sm:py-2 py-1 rounded-lg ${theme === "Dark"
                                        ? "text-white bg-blue-800 hover:bg-blue-600"
                                        : "bg-blue-600 text-white hover:bg-blue-800"
                                        }`}
                                >
                                    Download ▾
                                </button>

                                {openItem && (
                                    <div
                                        className={`absolute mt-1 w-32 rounded-lg shadow z-10 ${theme === "Dark"
                                            ? "bg-slate-800 text-white"
                                            : "bg-white text-black"
                                            }`}
                                    >
                                        <button
                                            onClick={() => {

                                                setOpenItem(false);
                                            }}
                                            className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                        >
                                            Excel (.xlsx)
                                        </button>

                                        <button
                                            onClick={() => {

                                                setOpenItem(false);
                                            }}
                                            className="block w-full text-left px-3 py-2 text-sm hover:bg-blue-500 hover:text-white"
                                        >
                                            PDF (.pdf)
                                        </button>
                                    </div>
                                )}
                            </div>

                        </div>
 <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead className={`${theme === "Dark" ? "bg-blue-800" : "bg-blue-600 text-white"}`}>
          <tr>
            <th
              className={`border px-4 py-1 text-md ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}
            >
              #
            </th>
            <th
              className={`border px-2 py-1 text-md cursor-pointer ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}
              onClick={() => handleSort("name")}
            >
              Item {sortConfig.key === "name" && (sortConfig.direction === "asc" ? "↑" : "↓")}
            </th>
            <th
              className={`border px-2 py-1 text-md cursor-pointer ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}
              onClick={() => handleSort("stock")}
            >
              Quantity {sortConfig.key === "stock" && (sortConfig.direction === "asc" ? "↑" : "↓")}
            </th>
            <th
              className={`border px-2 py-1 text-md cursor-pointer ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}
              onClick={() => handleSort("totalSales")}
            >
              Sales (KES) {sortConfig.key === "totalSales" && (sortConfig.direction === "asc" ? "↑" : "↓")}
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedItems.map((item, index) => (
            <tr
              key={index}
              className={`text-sm ${theme === "Dark" ? "hover:bg-blue-100 hover:text-black" : "bg-white border hover:bg-blue-100"}`}
            >
              <td className={`px-4 text-center py-2 ${theme === "Dark" ? "border-blue-800" : "border-gray-300 border"}`}>{index + 1}</td>
              <td className={`p-2 text-center text-sm ${theme === "Dark" ? "border-blue-800" : "border-gray-300 border"}`}>
                {item.name || "N/A"}
              </td>
              <td className={`p-2 text-center text-sm ${theme === "Dark" ? "border-blue-800" : "border-gray-300 border"}`}>
                {item.stock || 0}
              </td>
              <td className={`p-2 text-center text-sm ${theme === "Dark" ? "border-blue-800" : "border-gray-300 border"}`}>
                {(item.totalSales || 0).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

                    </div>
                </div>
            </section>


            {/**Date Modal */}
            {dateModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl shadow w-96 
                        ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white "
                        }`
                    }>

                        <h2 className="text-xl font-bold text-center mb-4">Select Date Range</h2>

                        <div className="flex justify-between mb-4 border-b">
                            <button
                                onClick={() => setActiveTab("day")}
                                className={`py-2 px-4 ${activeTab === "day" ? "border-b-2 border-blue-500 text-blue-500 font-bold" : "text-gray-500"}`}
                            >
                                Day
                            </button>
                            <button
                                onClick={() => setActiveTab("week")}
                                className={`py-2 px-4 ${activeTab === "week" ? "border-b-2 border-blue-500 text-blue-500 font-bold" : "text-gray-500"}`}
                            >
                                Week
                            </button>
                            <button
                                onClick={() => setActiveTab("month")}
                                className={`py-2 px-4 ${activeTab === "month" ? "border-b-2 border-blue-500 text-blue-500 font-bold" : "text-gray-500"}`}
                            >
                                Month
                            </button>
                            <button
                                onClick={() => setActiveTab("year")}
                                className={`py-2 px-4 ${activeTab === "year" ? "border-b-2 border-blue-500 text-blue-500 font-bold" : "text-gray-500"}`}
                            >
                                Year
                            </button>
                        </div>

                        {/* Content for Each Tab */}
                        {activeTab === "day" && (
                            <div className="mb-4">
                                <label className={`block text-sm font-medium mb-2  
                                 ${theme === "Dark"
                                        ? "text-white"
                                        : " text-black  "
                                    }`}
                                >Select a Day</label>
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full px-4 py-2 border rounded focus:ring-2   focus:outline-none text-black"
                                />
                            </div>
                        )}

                        {activeTab === "week" && (
                            <div className="mb-4">
                                <label className={`block text-sm font-medium  mb-2
                                   ${theme === "Dark"
                                        ? "text-white"
                                        : " text-black  "
                                    }`}
                                >Select a Week</label>
                                <input
                                    type="week"
                                    value={selectedWeek}
                                    onChange={(e) => setSelectedWeek(e.target.value)}
                                    className="w-full px-4 py-2 border rounded focus:ring-2   focus:outline-none text-black"
                                />
                            </div>
                        )}

                        {activeTab === "month" && (
                            <div className="mb-4">
                                <label className={`block text-sm font-medium  mb-2
                                   ${theme === "Dark"
                                        ? "text-white"
                                        : " text-black  "
                                    }`}
                                >Select a Month</label>
                                <input
                                    type="month"
                                    value={selectedMonth}
                                    onChange={(e) => setSelectedMonth(e.target.value)}
                                    className="w-full px-4 py-2 border rounded focus:ring-2   focus:outline-none text-black"
                                />
                            </div>
                        )}

                        {activeTab === "year" && (
                            <div className="mb-4">
                                <label className={`block text-sm font-medium text-gray-700 mb-2
                                   ${theme === "Dark"
                                        ? "text-white"
                                        : " text-black  "
                                    }`}
                                >Select a Year</label>
                                <select
                                    value={selectedYear}
                                    onChange={(e) => setSelectedYear(e.target.value)}
                                    className="w-full px-4 py-2 border rounded focus:ring-2   focus:outline-none text-black"
                                >
                                    {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="flex justify-around mt-3">
                            <button
                                onClick={handleFilter}
                                className={` text-white px-4 py-2 rounded  mt-4 
                                
                              ${theme === "Dark"
                                        ? "bg-green-800  hover:bg-green-600"
                                        : "bg-green-600  hover:bg-green-800 "
                                    }`}
                            >
                                Apply Filter
                            </button>
                            <button
                                onClick={DateModalFun}
                                className={` text-white px-4 py-2 rounded mt-4
                                  ${theme === "Dark"
                                        ? "bg-red-800  hover:bg-red-600"
                                        : "bg-red-600  hover:bg-red-800 "
                                    }`}
                            >
                                Cancel
                            </button>

                        </div>
                    </div>
                </div>
            )}


            {cartModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`} >
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>No Sales have been Made</p>
                    </div>
                </div>
            )}

            {timeModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`} >
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>Did not Select Time</p>
                    </div>
                </div>
            )}



        </div>
    );
};

export default Reports;
