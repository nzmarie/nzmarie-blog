"use client";

import { useEffect } from "react";
import AuthCheck from "../auth-check";
import AdminNavbar from "../../../../components/AdminNavbar";
import { useDatabaseStore, tables } from "../../../../lib/stores/databaseStore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DatabasePage() {
  const {
    tableData,
    selectedTable,
    isLoading,
    error,
    setSelectedTable,
    fetchTableData,
    fetchAllTableCounts,
  } = useDatabaseStore();

  useEffect(() => {
    fetchAllTableCounts();
  }, [fetchAllTableCounts]);

  const handleTableSelect = (table: string) => {
    setSelectedTable(table);
    if (!tableData[table]?.data) {
      fetchTableData(table);
    }
  };

  return (
    <AuthCheck>
      <div className="min-h-screen bg-gray-50">
        <AdminNavbar />
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  CockroachDB Dashboard
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  View and analyze database tables
                </p>
              </div>
              <div className="px-6 py-6">
                {error && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-800 rounded-md px-4 py-3 text-sm">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {tables.map((table) => (
                    <Card
                      key={table}
                      className={`cursor-pointer transition-colors ${
                        selectedTable === table
                          ? "ring-2 ring-blue-500"
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => handleTableSelect(table)}
                    >
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg capitalize">
                          {table.replace("_", " ")}
                        </CardTitle>
                        <CardDescription>
                          Records: {tableData[table]?.count ?? "Loading..."}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>

                {selectedTable && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Table: {selectedTable}</CardTitle>
                      <CardDescription>
                        Showing the latest{" "}
                        {tableData[selectedTable]?.data?.length ?? 0} of{" "}
                        {tableData[selectedTable]?.count} records
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <div className="text-center py-4">Loading data...</div>
                      ) : tableData[selectedTable]?.data?.length ? (
                        <div className="overflow-auto max-h-96">
                          <table className="w-full border-collapse border border-gray-300">
                            <thead>
                              <tr className="bg-gray-100">
                                {Object.keys(
                                  tableData[selectedTable].data[0]
                                ).map((key) => (
                                  <th
                                    key={key}
                                    className="border border-gray-300 px-4 py-2 text-left text-xs font-medium text-gray-700"
                                  >
                                    {key}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {tableData[selectedTable].data.map(
                                (row, index) => (
                                  <tr
                                    key={index}
                                    className="hover:bg-gray-50 align-top"
                                  >
                                    {Object.keys(row).map((key) => (
                                      <td
                                        key={key}
                                        className="border border-gray-300 px-4 py-2 text-xs max-w-xs break-words"
                                      >
                                        {formatCell(row[key])}
                                      </td>
                                    ))}
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="text-center py-6 text-sm text-gray-500">
                          No data available for this table.
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthCheck>
  );
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
