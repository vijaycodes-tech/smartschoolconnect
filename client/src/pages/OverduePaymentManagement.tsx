import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Clock,
  Phone,
  Mail,
  MessageSquare,
  Users,
  DollarSign,
  TrendingUp,
  Send,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Settings,
  ArrowLeft,
  Target,
  Activity
} from 'lucide-react';

interface CommunicationChannel {
  name: string;
  icon: any;
  color: string;
  stats: {
    sent: number;
    delivered?: number;
    read?: number;
    connected?: number;
    completed?: number;
    deliveryRate?: number;
    connectionRate?: number;
    openRate?: number;
  };
}

const communicationChannels: CommunicationChannel[] = [
  {
    name: 'WhatsApp',
    icon: MessageSquare,
    color: 'text-green-600',
    stats: { sent: 65, delivered: 44, read: 32, deliveryRate: 98 }
  },
  {
    name: 'IVR',
    icon: Phone,
    color: 'text-blue-600',
    stats: { sent: 12, connected: 10, completed: 8, connectionRate: 83 }
  },
  {
    name: 'Email',
    icon: Mail,
    color: 'text-purple-600',
    stats: { sent: 58, delivered: 44, read: 12, openRate: 76 }
  },
  {
    name: 'SMS',
    icon: MessageSquare,
    color: 'text-orange-600',
    stats: { sent: 28, delivered: 26, deliveryRate: 95 }
  }
];

export default function OverduePaymentManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedBracket, setSelectedBracket] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>('');

  // Fetch overdue payments data
  const { data: overdueData, isLoading } = useQuery({
    queryKey: ['/api/overdue-payments'],
  });

  // Fetch communication sequences
  const { data: sequences } = useQuery({
    queryKey: ['/api/communication-sequences'],
  });

  // Send bulk reminders mutation
  const sendRemindersMutation = useMutation({
    mutationFn: async ({ bracket, channel }: { bracket: string; channel: string }) => {
      return apiRequest('POST', '/api/overdue-payments/send-reminders', {
        bracket,
        channel
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Reminders Sent Successfully",
        description: `${data.sent} reminders sent via ${selectedChannel}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/overdue-payments'] });
    },
    onError: (error) => {
      toast({
        title: "Failed to Send Reminders",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const handleSendReminders = () => {
    if (!selectedBracket || !selectedChannel) {
      toast({
        title: "Selection Required",
        description: "Please select both time bracket and communication channel",
        variant: "destructive",
      });
      return;
    }

    sendRemindersMutation.mutate({
      bracket: selectedBracket,
      channel: selectedChannel
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading overdue payment data...</p>
        </div>
      </div>
    );
  }

  const totalOverdueStudents = Object.values(overdueData?.brackets || {})
    .reduce((sum: number, bracket: any) => sum + bracket.count, 0);
  
  const totalOverdueAmount = Object.values(overdueData?.brackets || {})
    .reduce((sum: number, bracket: any) => sum + bracket.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild data-testid="back-button">
                <a href="/fee-management">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Fee Management
                </a>
              </Button>
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-3">
                  <Clock className="h-8 w-8 text-red-600" />
                  Overdue Payment Management
                </h1>
                <p className="text-muted-foreground">
                  Manage and track overdue fee payments with automated reminders
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Overdue Students</p>
                  <p className="text-2xl font-bold text-red-600">{totalOverdueStudents}</p>
                </div>
                <Users className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Overdue Amount</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(totalOverdueAmount)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Messages Sent Today</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {Object.values(overdueData?.communicationStats || {})
                      .reduce((sum: number, stat: any) => sum + (stat.sent || 0), 0)}
                  </p>
                </div>
                <Send className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Response Rate</p>
                  <p className="text-2xl font-bold text-green-600">78%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="brackets" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="brackets">Time Brackets</TabsTrigger>
            <TabsTrigger value="communication">Communication Stats</TabsTrigger>
            <TabsTrigger value="sequences">Automated Sequences</TabsTrigger>
          </TabsList>

          <TabsContent value="brackets">
            <div className="space-y-6">
              {/* Time Bracket Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(overdueData?.brackets || {}).map(([bracket, data]: [string, any]) => (
                  <Card key={bracket} className="border-l-4 border-l-red-500">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{bracket} Days Overdue</span>
                        <Badge variant="destructive">{data.count} Students</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Total Amount</span>
                          <span className="font-bold text-red-600">{formatCurrency(data.amount)}</span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium">Affected Students:</p>
                          <div className="text-xs text-muted-foreground space-y-1">
                            {data.students.map((student: string, index: number) => (
                              <div key={index}>{student}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Bulk Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    Send Bulk Reminders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Time Bracket</label>
                      <Select value={selectedBracket} onValueChange={setSelectedBracket}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select time bracket" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.keys(overdueData?.brackets || {}).map((bracket) => (
                            <SelectItem key={bracket} value={bracket}>
                              {bracket} Days Overdue
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Communication Channel</label>
                      <Select value={selectedChannel} onValueChange={setSelectedChannel}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select channel" />
                        </SelectTrigger>
                        <SelectContent>
                          {communicationChannels.map((channel) => (
                            <SelectItem key={channel.name} value={channel.name}>
                              {channel.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-end">
                      <Button 
                        onClick={handleSendReminders}
                        disabled={sendRemindersMutation.isPending || !selectedBracket || !selectedChannel}
                        className="w-full"
                        data-testid="send-reminders"
                      >
                        {sendRemindersMutation.isPending ? (
                          <>
                            <Clock className="h-4 w-4 mr-2 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Send Reminders
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {selectedBracket && selectedChannel && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        This will send {selectedChannel} reminders to all students who are {selectedBracket} days overdue 
                        ({overdueData?.brackets?.[selectedBracket]?.count || 0} students).
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="communication">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {communicationChannels.map((channel) => {
                const Icon = channel.icon;
                const stats = overdueData?.communicationStats?.[channel.name.toLowerCase()] || channel.stats;
                
                return (
                  <Card key={channel.name}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Icon className={`h-5 w-5 ${channel.color}`} />
                        {channel.name} Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-2xl font-bold">{stats.sent}</p>
                            <p className="text-sm text-muted-foreground">Sent</p>
                          </div>
                          <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-2xl font-bold">
                              {stats.delivered || stats.connected || stats.read || 0}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {stats.delivered ? 'Delivered' : stats.connected ? 'Connected' : 'Read'}
                            </p>
                          </div>
                        </div>
                        
                        {(stats.deliveryRate || stats.connectionRate || stats.openRate) && (
                          <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                            <p className="text-xl font-bold text-blue-600">
                              {stats.deliveryRate || stats.connectionRate || stats.openRate}%
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {stats.deliveryRate ? 'Delivery Rate' : stats.connectionRate ? 'Connection Rate' : 'Open Rate'}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="sequences">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Automated Communication Sequences
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sequences?.map((sequence: any) => (
                      <div key={sequence.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <Calendar className="h-5 w-5 text-blue-600" />
                            <div>
                              <h4 className="font-semibold">{sequence.name}</h4>
                              <p className="text-sm text-muted-foreground">{sequence.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={sequence.isActive ? "default" : "secondary"}>
                              Day {sequence.day}
                            </Badge>
                            {sequence.isActive ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-gray-400" />
                            )}
                          </div>
                        </div>
                        
                        <div className="text-sm space-y-2">
                          <div>
                            <span className="font-medium">Channels: </span>
                            <span className="text-muted-foreground">
                              {Array.isArray(sequence.channels) ? sequence.channels.join(', ') : sequence.channels}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium">Message: </span>
                            <span className="text-muted-foreground italic">"{sequence.messageTemplate}"</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}