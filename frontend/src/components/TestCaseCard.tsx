import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Play, 
  Edit3, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Trash2
} from "lucide-react";

interface TestCase {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Draft' | 'Ready' | 'Running' | 'Passed' | 'Failed';
  steps: string[];
  expectedResult: string;
  createdAt?: Date;
  executionTime?: number;
}

interface TestCaseCardProps {
  testCase: TestCase;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onExecute: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const priorityColors = {
  Low: 'bg-muted text-muted-foreground',
  Medium: 'bg-warning/20 text-warning border-warning/30',
  High: 'bg-destructive/20 text-destructive border-destructive/30',
  Critical: 'bg-destructive text-destructive-foreground'
};

const statusColors = {
  Draft: 'bg-muted text-muted-foreground',
  Ready: 'bg-primary/20 text-primary border-primary/30',
  Running: 'bg-warning/20 text-warning border-warning/30',
  Passed: 'bg-success/20 text-success border-success/30',
  Failed: 'bg-destructive/20 text-destructive border-destructive/30'
};

const statusIcons = {
  Draft: Clock,
  Ready: AlertCircle,
  Running: Clock,
  Passed: CheckCircle,
  Failed: XCircle
};

export const TestCaseCard = ({ 
  testCase, 
  isSelected, 
  onToggleSelect, 
  onExecute, 
  onEdit,
  onDelete 
}: TestCaseCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const StatusIcon = statusIcons[testCase.status];

  return (
    <Card className={`transition-all duration-300 hover:shadow-card animate-slide-up ${
      isSelected ? 'ring-2 ring-primary shadow-glow' : ''
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => onToggleSelect(testCase.id)}
              className="mt-1"
            />
            <div className="flex-1">
              <CardTitle className="text-lg text-foreground flex items-center gap-2">
                {testCase.title}
                <StatusIcon className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {testCase.description}
              </p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <span>ID: {testCase.id}</span>
                {testCase.createdAt && (
                  <>
                    <span>•</span>
                    <span>Created: {testCase.createdAt.toLocaleDateString()}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={priorityColors[testCase.priority]}>
              {testCase.priority}
            </Badge>
            <Badge variant="outline" className={statusColors[testCase.status]}>
              {testCase.status}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => onExecute(testCase.id)}
              disabled={testCase.status === 'Running'}
              className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
            >
              <Play className="h-3 w-3 mr-1" />
              Execute
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(testCase.id)}
            >
              <Edit3 className="h-3 w-3 mr-1" />
              Edit
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => onDelete(testCase.id)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Delete
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsExpanded(!isExpanded)}
              className="ml-auto"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
              Details
            </Button>
          </div>

          {/* Expandable details */}
          {isExpanded && (
            <div className="space-y-3 animate-slide-up bg-gradient-accent rounded-lg p-3">
              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">Test Steps:</h4>
                <ol className="text-sm text-muted-foreground space-y-1">
                  {testCase.steps.map((step, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="text-primary font-medium">{index + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-foreground mb-1">Expected Result:</h4>
                <p className="text-sm text-muted-foreground bg-card p-2 rounded border border-border">
                  {testCase.expectedResult}
                </p>
              </div>

              {testCase.executionTime && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Execution time: {testCase.executionTime}ms</span>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};