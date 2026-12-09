import { isExtendedKind } from "@/components/ui/components/charts/internal/chartModels";
import { extendedChartExample } from "../docs/chartExamples";
import { docsTopics } from "../docs/topics";

export interface DiagramExample {
  id: string;
  name: string;
  description: string;
  source: string;
}

export const examples: DiagramExample[] = [
  {
    id: "flowchart",
    name: "Flowchart",
    description: "Decisions and workflows",
    source: `flowchart TD
    Start([Start]) --> Auth{Authenticated?}
    Auth -->|Yes| Dashboard[Open dashboard]
    Auth -->|No| Login[Sign in]
    Login --> Start
    Dashboard --> End([Done])
    style node Auth fill:#f7e8cf,stroke:#b9a077
    style node Dashboard fill:#dceee3,stroke:#86ad96`,
  },
  {
    id: "dfd",
    name: "Data flow diagram",
    description: "Level 1 order processing, data stores and labeled data flows",
    source: `dataFlowDiagram LR
    title Order management
    level 1
    external Customer "Customer"
    process P1 "1.0" "Receive order"
    process P2 "2.0" "Fulfill order"
    store D1 "Orders"
    Customer --> P1 : Order details
    P1 --> Customer : Order confirmation
    P1 --> P2 : Validated order
    P1 --> D1 : Order record
    D1 --> P2 : Stored order
    styleDefault node dfd-process fill:#dce8f8,stroke:#8195b1
    style node D1 fill:#dceee3,stroke:#86ad96`,
  },
  {
    id: "dfd-context",
    name: "Order system context",
    description:
      "Level 0 context diagram with external entities and one process",
    source: `dataFlowDiagram LR
    title Order system context
    level 0
    external Customer "Customer"
    external Warehouse "Warehouse"
    process System "0" "Order management"
    Customer --> System : Order details
    System --> Customer : Order status
    System --> Warehouse : Fulfillment request
    Warehouse --> System : Shipment details`,
  },
  {
    id: "dfd-detail",
    name: "Order validation detail",
    description: "Level 2 decomposition of the order intake process",
    source: `dataFlowDiagram LR
    title Order intake detail
    level 2
    external Customer "Customer"
    process P11 "1.1" "Validate order"
    process P12 "1.2" "Record order"
    store D1 "Orders"
    Customer --> P11 : Order details
    P11 --> P12 : Valid order
    P12 --> D1 : Order record
    P12 --> Customer : Order confirmation`,
  },
  {
    id: "sequence",
    name: "Sequence",
    description: "Interactions between participants",
    source: `sequenceDiagram
    actor User
    participant API as API Gateway
    participant DB as Database
    User->>API: Save project
    API->>DB: Insert record
    DB-->>API: Record saved
    API-->>User: Success
    style node API fill:#dce8f8,stroke:#7891b2,lifeline:#7891b2
    style node DB fill:#dceee3,stroke:#86ad96,lifeline:#86ad96`,
  },
  {
    id: "class",
    name: "Class",
    description: "Object-oriented structure",
    source: `classDiagram
    class User {
        #id: UUID
        +email: string
    }
    class Order {
        +totalAmount: Decimal
    }
    User "1" *-- "0..*" Order : places
    style node User header-fill:#dce8f8,stroke:#7891b2
    style node Order header-fill:#dceee3,stroke:#86ad96`,
  },
  {
    id: "usecase",
    name: "Use case",
    description: "Actors and system capabilities",
    source: `usecase
direction LR
actor Customer
actor Admin
systemBoundary "Order management"
    Login("Sign in")
    Order("Place order")
    Track("Track order")
    Manage("Manage orders")
end
Customer --- Login
Customer --- Order
Customer --- Track
Admin --- Manage
Order ..> Login : <<include>>
style group "Order management" header-fill:#dce8f8
style node Order fill:#dceee3,stroke:#86ad96`,
  },
  {
    id: "activity",
    name: "Activity",
    description: "Actions, branches and swimlanes",
    source: `activityDiagram
    |Customer|
    start
    :Submit order;
    |Order service|
    if (Accepted?) then (yes)
        :Reserve inventory;
    else (no)
        :Request update;
    endif
    :Notify customer;
    stop
    style group "Order service" header-fill:#dce8f8
    style node "Reserve inventory" fill:#dceee3,stroke:#86ad96
    style node "Request update" fill:#f5dddd,stroke:#bb7777`,
  },
  {
    id: "state",
    name: "State",
    description: "Lifecycle and state transitions",
    source: `stateDiagram
    [*] --> Draft
    Draft --> Review : Submit
    Review --> Draft : Revise
    Review --> Approved : Accept
    Approved --> [*]
    style node Draft fill:#dce8f8,stroke:#7891b2
    style node Review fill:#f7e8cf,stroke:#b9a077
    style node Approved fill:#dceee3,stroke:#86ad96`,
  },
  {
    id: "er",
    name: "Entity relationship",
    description: "Database entities and cardinality",
    source: `erDiagram
    CUSTOMER {
        UUID id PK
        string email
    }
    ORDER {
        UUID id PK
        UUID customer_id FK
    }
    CUSTOMER ||--o{ ORDER : places
    style node CUSTOMER header-fill:#dce8f8,stroke:#7891b2
    style node ORDER header-fill:#dceee3,stroke:#86ad96
    styleDefault node entity key-fill:#dce8f8,key-color:#344863`,
  },
  {
    id: "deployment",
    name: "Deployment",
    description: "Infrastructure topology",
    source: `deploymentDiagram
    direction LR
    device Client as "Client device" {
        artifact Browser as "Browser app"
    }
    device Server as "Application server" {
        environment Runtime as "Node.js runtime" {
            artifact API as "Order API"
        }
    }
    node Database as "Database server"
    Client --- Server : HTTPS
    Server --- Database : SQL
    styleDefault group device fill:#edf2fa,stroke:#8195b1
    style group Runtime header-fill:#dce8f8
    style group Database fill:#f7e8cf,stroke:#b9a077
    style node API fill:#dceee3,stroke:#86ad96`,
  },
  {
    id: "mindmap",
    name: "Mind map",
    description: "Ideas and hierarchies",
    source: `mindmap
  root((Project))
    Planning
      Requirements
      Research
    Design
      Components
      Prototypes
    Delivery
      Testing
      Launch
  style node root fill:#dce8f8,stroke:#7891b2
  style node "Planning" fill:#dceee3,stroke:#86ad96
  style node "Design" fill:#f7e8cf,stroke:#b9a077`,
  },
  {
    id: "gantt",
    name: "Gantt",
    description: "Schedules and dependencies",
    source: `gantt
    title Release plan
    dateFormat YYYY-MM-DD
    section Development
    Build :active, build, 2026-12-01, 7d
    Test :test, after build, 3d
    Release :milestone, release, after test, 0d`,
  },
  {
    id: "pie",
    name: "Pie",
    description: "Category proportions",
    source: `pie
    title Project status
    "Complete" : 42
    "Active" : 28
    "Planned" : 30`,
  },
  {
    id: "xy",
    name: "XY chart",
    description: "Bar and line series",
    source: `xychart
    x-axis [Jan, Feb, Mar]
    y-axis "Requests" 0 --> 100
    bar [30, 52, 45]
    line [25, 45, 60]`,
  },
  {
    id: "flowchart-payment",
    name: "Checkout workflow",
    description: "Inventory validation, payment retries and order confirmation",
    source: `flowchart TD
    A([Cart]) --> B{Stock available?}
    B -->|Yes| C[Collect payment]
    B -->|No| D[Update cart]
    D --> A
    C --> E{Payment accepted?}
    E -->|Yes| F[Confirm order]
    E -->|No| G[Retry payment]
    G --> C
    F --> H([Done])`,
  },
  {
    id: "sequence-login",
    name: "Authentication sequence",
    description: "Browser, authentication service and session storage",
    source: `sequenceDiagram
    actor User
    participant Browser
    participant Auth as Auth service
    participant Store as Session store
    User->>Browser: Enter credentials
    Browser->>Auth: Authenticate
    Auth->>Store: Create session
    Store-->>Auth: Session ID
    Auth-->>Browser: Session cookie
    Browser-->>User: Dashboard`,
  },
  {
    id: "class-library",
    name: "Library domain model",
    description: "Books, members and loan relationships",
    source: `classDiagram
    class Book {
        +isbn: string
        +title: string
    }
    class Member {
        +id: UUID
        +name: string
    }
    class Loan {
        +dueDate: Date
        +returnBook() void
    }
    Member "1" -- "0..*" Loan : borrows
    Book "1" -- "0..*" Loan : references`,
  },
  {
    id: "usecase-booking",
    name: "Appointment booking",
    description: "Customer, receptionist and external notification service",
    source: `usecase
direction LR
actor Customer
actor Receptionist
actor Mail as "Notification service" <<system>>
systemBoundary "Appointment system"
    Book("Book appointment")
    Check("Check availability")
    Notify("Send confirmation")
    Cancel("Cancel appointment")
end
Customer --- Book
Customer --- Cancel
Receptionist --- Check
Mail --- Notify
Book ..> Check : <<include>>
Book ..> Notify : <<include>>`,
  },
  {
    id: "activity-approval",
    name: "Expense approval",
    description: "Cross-team review with decision branches",
    source: `activityDiagram
    |Employee|
    start
    :Submit expense;
    |Manager|
    if (Approved?) then (yes)
        |Finance|
        :Schedule reimbursement;
    else (no)
        |Employee|
        :Revise request;
    endif
    :Record outcome;
    stop`,
  },
  {
    id: "state-order",
    name: "Order lifecycle",
    description: "Order status transitions from submission to delivery",
    source: `stateDiagram
    [*] --> Pending
    Pending --> Paid : Payment received
    Pending --> Cancelled : Cancel
    Paid --> Shipped : Dispatch
    Shipped --> Delivered : Receive
    Cancelled --> [*]
    Delivered --> [*]`,
  },
  {
    id: "er-commerce",
    name: "Commerce database",
    description: "Customers, orders, order items and products",
    source: `erDiagram
    CUSTOMER {
        UUID id PK
        string email
    }
    ORDER {
        UUID id PK
        UUID customer_id FK
    }
    ORDER_ITEM {
        UUID id PK
        UUID order_id FK
        UUID product_id FK
        int quantity
    }
    PRODUCT {
        UUID id PK
        string name
    }
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : references`,
  },
  {
    id: "deployment-web",
    name: "Web application infrastructure",
    description: "Client, edge proxy, application runtime and database",
    source: `deploymentDiagram
    direction LR
    device Client as "Browser"
    node Edge as "Reverse proxy"
    node App as "Application server" {
        environment Runtime as "Node.js" {
            artifact Service as "Web service"
        }
    }
    node DB as "PostgreSQL"
    Client --> Edge : HTTPS
    Edge --> App : HTTP
    App --> DB : SQL`,
  },
  {
    id: "mindmap-launch",
    name: "Product launch plan",
    description: "Research, development, marketing and operations",
    source: `mindmap
  root((Product launch))
    Research
      Interviews
      Competitor review
    Development
      Prototype
      Testing
    Marketing
      Landing page
      Campaign
    Operations
      Support
      Analytics`,
  },
  ...docsTopics.flatMap((topic): DiagramExample[] =>
    isExtendedKind(topic.id)
      ? [
          {
            id: topic.id,
            name: topic.title,
            description: topic.description.replace(/\.$/, ""),
            source: extendedChartExample(topic.id).source,
          },
        ]
      : [],
  ),
];

export function exampleDocument(example: DiagramExample): string {
  return (
    "# " +
    example.name +
    "\n\n" +
    example.description +
    ".\n\n```diagram\n" +
    example.source +
    "\n```\n"
  );
}

export const initialDocument =
  "# Authentication workflow\n\nA simple sign-in flow with credential validation.\n\n```diagram\n" +
  examples[0].source +
  "\n```\n\n> Edit the source to see your changes in the preview.\n";
