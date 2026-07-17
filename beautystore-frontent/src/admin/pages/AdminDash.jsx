import React, { useState, useEffect } from 'react';
import { Users, Sparkles, TrendingUp, Calendar, DollarSign, Star, Clock, Eye, CheckCircle, XCircle, ArrowUp, ArrowDown, Activity } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AdminDash() {
  const [timeRange, setTimeRange] = useState('week');
  const [animateCharts, setAnimateCharts] = useState(false);

  useEffect(() => {
    setAnimateCharts(true);
  }, []);

  // Sample data for charts
  const registrationData = [
    { name: 'Mon', beauticians: 12, users: 45 },
    { name: 'Tue', beauticians: 19, users: 62 },
    { name: 'Wed', beauticians: 15, users: 58 },
    { name: 'Thu', beauticians: 22, users: 71 },
    { name: 'Fri', beauticians: 28, users: 85 },
    { name: 'Sat', beauticians: 18, users: 52 },
    { name: 'Sun', beauticians: 14, users: 48 }
  ];

  const revenueData = [
    { month: 'Jan', revenue: 4200, bookings: 156 },
    { month: 'Feb', revenue: 5800, bookings: 198 },
    { month: 'Mar', revenue: 7200, bookings: 234 },
    { month: 'Apr', revenue: 6500, bookings: 212 },
    { month: 'May', revenue: 8900, bookings: 287 },
    { month: 'Jun', revenue: 9500, bookings: 312 }
  ];

  const statusDistribution = [
    { name: 'Approved', value: 156, color: '#10b981' },
    { name: 'Pending', value: 34, color: '#f59e0b' },
    { name: 'Rejected', value: 12, color: '#ef4444' }
  ];

  const specializationData = [
    { name: 'Hair Styling', count: 45 },
    { name: 'Makeup', count: 38 },
    { name: 'Skincare', count: 32 },
    { name: 'Nail Art', count: 28 },
    { name: 'Spa', count: 22 },
    { name: 'Others', count: 37 }
  ];

  const bookingTrends = [
    { time: '9 AM', bookings: 15 },
    { time: '11 AM', bookings: 28 },
    { time: '1 PM', bookings: 42 },
    { time: '3 PM', bookings: 38 },
    { time: '5 PM', bookings: 52 },
    { time: '7 PM', bookings: 31 }
  ];

  const stats = [
    {
      title: 'Total Users',
      value: '2,847',
      change: '+12.5%',
      trend: 'up',
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Active Beauticians',
      value: '156',
      change: '+8.2%',
      trend: 'up',
      icon: Sparkles,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600'
    },
    {
      title: 'Total Revenue',
      value: '$42,350',
      change: '+23.1%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: 'Bookings',
      value: '1,289',
      change: '-3.4%',
      trend: 'down',
      icon: Calendar,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600'
    }
  ];

  const recentActivity = [
    { id: 1, action: 'New beautician registration', user: 'Sarah Johnson', time: '5 min ago', type: 'success' },
    { id: 2, action: 'Booking completed', user: 'Mike Chen', time: '12 min ago', type: 'info' },
    { id: 3, action: 'Profile updated', user: 'Emma Wilson', time: '28 min ago', type: 'warning' },
    { id: 4, action: 'Payment received', user: 'James Brown', time: '1 hour ago', type: 'success' },
    { id: 5, action: 'New review posted', user: 'Lisa Anderson', time: '2 hours ago', type: 'info' }
  ];

  const topBeauticians = [
    { id: 1, name: 'Jennifer Lopez', rating: 4.9, bookings: 142, revenue: '$8,450' },
    { id: 2, name: 'Maria Garcia', rating: 4.8, bookings: 128, revenue: '$7,680' },
    { id: 3, name: 'Ashley Chen', rating: 4.7, bookings: 115, revenue: '$6,900' },
    { id: 4, name: 'Sophie Miller', rating: 4.9, bookings: 108, revenue: '$6,480' },
    { id: 5, name: 'Rachel Kim', rating: 4.6, bookings: 95, revenue: '$5,700' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard Overview
            </h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your platform.</p>
          </div>
          <div className="flex items-center space-x-2">
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 bg-white"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div 
              key={idx} 
              className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all p-6 border"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`${stat.bgColor} p-3 rounded-xl`}>
                  <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
                <div className={`flex items-center space-x-1 text-sm font-medium ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.trend === 'up' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  <span>{stat.change}</span>
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Registration Trends */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Registration Trends</h2>
                <p className="text-sm text-gray-500 mt-1">Daily new users and beauticians</p>
              </div>
              <Activity className="w-6 h-6 text-purple-500" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={registrationData}>
                <defs>
                  <linearGradient id="colorBeauticians" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="beauticians" 
                  stroke="#a855f7" 
                  fillOpacity={1} 
                  fill="url(#colorBeauticians)"
                  name="Beauticians"
                  animationDuration={1500}
                />
                <Area 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#3b82f6" 
                  fillOpacity={1} 
                  fill="url(#colorUsers)"
                  name="Users"
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Status Distribution */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Beautician Status</h2>
                <p className="text-sm text-gray-500 mt-1">Application distribution</p>
              </div>
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <div className="flex items-center justify-between">
              <ResponsiveContainer width="50%" height={250}>
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={1000}
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {statusDistribution.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                      <p className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Revenue & Bookings</h2>
                <p className="text-sm text-gray-500 mt-1">Monthly performance</p>
              </div>
              <DollarSign className="w-6 h-6 text-green-500" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis yAxisId="left" stroke="#9ca3af" />
                <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  name="Revenue ($)"
                  dot={{ r: 4 }}
                  animationDuration={1500}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="bookings" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  name="Bookings"
                  dot={{ r: 4 }}
                  animationDuration={1500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Specialization Distribution */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Specializations</h2>
                <p className="text-sm text-gray-500 mt-1">Beautician categories</p>
              </div>
              <Sparkles className="w-6 h-6 text-purple-500" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={specializationData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" stroke="#9ca3af" />
                <YAxis dataKey="name" type="category" stroke="#9ca3af" width={100} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#a855f7" 
                  radius={[0, 8, 8, 0]}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Top Beauticians */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Top Performing Beauticians</h2>
                <p className="text-sm text-gray-500 mt-1">Based on bookings and revenue</p>
              </div>
              <Star className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="space-y-4">
              {topBeauticians.map((beautician, idx) => (
                <div 
                  key={beautician.id} 
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl hover:shadow-md transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      #{idx + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{beautician.name}</p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="flex items-center text-sm text-gray-600">
                          <Star className="w-4 h-4 text-yellow-500 mr-1 fill-yellow-500" />
                          {beautician.rating}
                        </span>
                        <span className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          {beautician.bookings} bookings
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-green-600">{beautician.revenue}</p>
                    <p className="text-xs text-gray-500">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                <p className="text-sm text-gray-500 mt-1">Latest updates</p>
              </div>
              <Clock className="w-6 h-6 text-blue-500" />
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 pb-4 border-b last:border-b-0">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'success' ? 'bg-green-500' :
                    activity.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{activity.action}</p>
                    <p className="text-sm text-gray-500">{activity.user}</p>
                    <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Booking Trends */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Peak Booking Hours</h2>
              <p className="text-sm text-gray-500 mt-1">Average bookings by time of day</p>
            </div>
            <Clock className="w-6 h-6 text-orange-500" />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={bookingTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                dataKey="bookings" 
                fill="#f97316"
                radius={[8, 8, 0, 0]}
                animationDuration={1500}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}