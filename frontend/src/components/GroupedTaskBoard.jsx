import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const GroupedTaskBoard = () => {
  const [groupedTasks, setGroupedTasks] = useState(null);
  const [expandedDates, setExpandedDates] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGroupedTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tasks/grouped');
      if (!response.ok) throw new Error('Failed to fetch grouped tasks');
      const data = await response.json();
      setGroupedTasks(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching grouped tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupedTasks();
  }, []);

  const toggleDateExpanded = (date) => {
    const newExpanded = new Set(expandedDates);
    if (newExpanded.has(date)) {
      newExpanded.delete(date);
    } else {
      newExpanded.add(date);
    }
    setExpandedDates(newExpanded);
  };

  const handleTaskToggle = async (taskId) => {
    try {
      const response = await fetch(`http://localhost:8080/api/tasks/${taskId}/toggle`, {
          const response = await fetch(`http://localhost:8081/api/tasks/${taskId}/toggle`, {
        method: 'PATCH',
      });
      if (response.ok) {
        fetchGroupedTasks();
      }
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  const handleTaskDelete = async (taskId) => {
    try {
      const response = await fetch(`http://localhost:8080/api/tasks/${taskId}`, {
          const response = await fetch(`http://localhost:8081/api/tasks/${taskId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchGroupedTasks();
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'LOW':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const isOverdue = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date < today;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-600">Loading grouped tasks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        <p className="font-semibold">Error loading tasks</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!groupedTasks || groupedTasks.dateGroups.length === 0) {
    return (
      <div className="text-center py-12 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg">
        <p className="text-gray-600 text-lg">No tasks yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overall Progress */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg p-6 border border-teal-200"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Overall Progress</h3>
          <span className="text-2xl font-bold text-teal-600">
            {Math.round(groupedTasks.overallProgressPercentage)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${groupedTasks.overallProgressPercentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="bg-gradient-to-r from-teal-500 to-blue-500 h-full rounded-full"
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {groupedTasks.totalCompletedTasks} of {groupedTasks.totalTasks} tasks completed
        </p>
      </motion.div>

      {/* Date Groups */}
      <AnimatePresence>
        {groupedTasks.dateGroups.map((group, index) => (
          <motion.div
            key={group.date}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: index * 0.1 }}
            className={`rounded-lg border-2 transition-colors ${
              isOverdue(group.date) && !group.tasks.every(t => t.completed)
                ? 'border-red-300 bg-red-50'
                : 'border-gray-200 bg-white hover:border-teal-300'
            }`}
          >
            {/* Date Header */}
            <motion.button
              onClick={() => toggleDateExpanded(group.date)}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4 flex-1 text-left">
                <div>
                  <h4 className="font-bold text-gray-800 text-lg">
                    {formatDate(group.date)}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {group.totalTasks} {group.totalTasks === 1 ? 'task' : 'tasks'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="inline-block bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm font-semibold">
                    {Math.round(group.progressPercentage)}%
                  </span>
                </div>
                <motion.div
                  animate={{
                    rotate: expandedDates.has(group.date) ? 180 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronDown className="w-5 h-5 text-gray-600" />
                </motion.div>
              </div>
            </motion.button>

            {/* Progress Bar */}
            <div className="px-4 pb-3">
              <div className="flex gap-2 text-xs text-gray-600 mb-2">
                <span>{group.completedTasks} completed</span>
                <span>•</span>
                <span>{group.pendingTasks} pending</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${group.progressPercentage}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="bg-gradient-to-r from-green-400 to-teal-500 h-full rounded-full"
                />
              </div>
            </div>

            {/* Expanded Tasks */}
            <AnimatePresence>
              {expandedDates.has(group.date) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-200"
                >
                  <div className="divide-y divide-gray-100 p-4 space-y-3">
                    {group.tasks.map((task, taskIndex) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: taskIndex * 0.05 }}
                        className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                          task.completed
                            ? 'bg-gray-50'
                            : 'bg-white hover:bg-blue-50'
                        }`}
                      >
                        {/* Checkbox */}
                        <button
                          onClick={() => handleTaskToggle(task.id)}
                          className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                            task.completed
                              ? 'bg-green-500 border-green-500'
                              : 'border-gray-300 hover:border-green-500'
                          }`}
                        >
                          {task.completed && (
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>

                        {/* Task Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`text-sm font-medium transition-all ${
                              task.completed
                                ? 'line-through text-gray-500'
                                : 'text-gray-800'
                            }`}>
                              {task.title}
                            </p>
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${getPriorityColor(task.priority)}`}>
                              {task.priority}
                            </span>
                          </div>
                          {task.description && (
                            <p className="text-xs text-gray-600 mt-1">{task.description}</p>
                          )}
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleTaskDelete(task.id)}
                          className="flex-shrink-0 text-red-500 hover:text-red-700 transition-colors p-1"
                          title="Delete task"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default GroupedTaskBoard;
