"use client";

import {
  BookOpen,
  Users,
  FileText,
  AlertTriangle,
  Library,
  UserCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/types";

interface DashboardClientProps {
  stats: DashboardStats;
}

export function DashboardClient({ stats }: DashboardClientProps) {
  const statCards = [
    {
      title: "Active Books",
      value: stats.activeBooks,
      icon: BookOpen,
      description: `${stats.totalBooks} total books`,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Active Members",
      value: stats.activeMembers,
      icon: Users,
      description: `${stats.totalMembers} total members`,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Issued Books",
      value: stats.issuedBooks,
      icon: FileText,
      description: "Currently on loan",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Overdue Loans",
      value: stats.overdueLoans,
      icon: AlertTriangle,
      description: stats.overdueLoans > 0 ? "Needs attention" : "All on time",
      color: stats.overdueLoans > 0 ? "text-red-600" : "text-gray-600",
      bgColor: stats.overdueLoans > 0 ? "bg-red-50" : "bg-gray-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your library system</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">
                  {stat.value}
                </div>
                <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Library className="h-5 w-5" />
              Library Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Books</span>
              <span className="font-semibold">{stats.totalBooks}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Active Books</span>
              <span className="font-semibold">{stats.activeBooks}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Books on Loan</span>
              <span className="font-semibold">{stats.issuedBooks}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Available Books</span>
              <span className="font-semibold text-green-600">
                {stats.activeBooks - stats.issuedBooks}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Member Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Members</span>
              <span className="font-semibold">{stats.totalMembers}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Active Members</span>
              <span className="font-semibold">{stats.activeMembers}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Current Loans</span>
              <span className="font-semibold">{stats.issuedBooks}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Overdue</span>
              <span
                className={`font-semibold ${
                  stats.overdueLoans > 0 ? "text-red-600" : "text-green-600"
                }`}
              >
                {stats.overdueLoans}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {stats.overdueLoans > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Attention Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-700">
              You have {stats.overdueLoans} overdue loan
              {stats.overdueLoans > 1 ? "s" : ""}. Please check the Loans page
              to follow up.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
