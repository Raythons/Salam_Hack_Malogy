using System;
using System.Text.Json;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace SalamHackApi.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "categories",
                columns: table => new
                {
                    category_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    parent_id = table.Column<Guid>(type: "uuid", nullable: true),
                    icon_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    color = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_categories", x => x.category_id);
                    table.ForeignKey(
                        name: "FK_categories_categories_parent_id",
                        column: x => x.parent_id,
                        principalTable: "categories",
                        principalColumn: "category_id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "users",
                columns: table => new
                {
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    first_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    last_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    email = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    password_hash = table.Column<string>(type: "text", nullable: false),
                    preferred_currency = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    timezone = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_users", x => x.user_id);
                });

            migrationBuilder.CreateTable(
                name: "ai_context_snapshots",
                columns: table => new
                {
                    context_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    period_start = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    period_end = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    summary_text = table.Column<string>(type: "text", nullable: true),
                    key_patterns = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    financial_summary = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    emotional_summary = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ai_context_snapshots", x => x.context_id);
                    table.ForeignKey(
                        name: "FK_ai_context_snapshots_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "behavior_patterns",
                columns: table => new
                {
                    pattern_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    type = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    confidence_score = table.Column<double>(type: "double precision", nullable: true),
                    intensity_score = table.Column<double>(type: "double precision", nullable: true),
                    status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    period_start = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    period_end = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    explanation_data = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_behavior_patterns", x => x.pattern_id);
                    table.ForeignKey(
                        name: "FK_behavior_patterns_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "chat_messages",
                columns: table => new
                {
                    chat_message_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    role = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    message = table.Column<string>(type: "text", nullable: false),
                    session_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_chat_messages", x => x.chat_message_id);
                    table.ForeignKey(
                        name: "FK_chat_messages_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "financial_snapshots",
                columns: table => new
                {
                    snapshot_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    period_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    period_start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    period_end = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    total_spent = table.Column<decimal>(type: "numeric(12,2)", nullable: false),
                    total_income = table.Column<decimal>(type: "numeric(12,2)", nullable: false),
                    savings = table.Column<decimal>(type: "numeric(12,2)", nullable: false),
                    category_breakdown = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    hourly_spending = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    comparison_last_period = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    spending_velocity = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    goal_progress = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_financial_snapshots", x => x.snapshot_id);
                    table.ForeignKey(
                        name: "FK_financial_snapshots_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "goals",
                columns: table => new
                {
                    goal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    type = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    target_amount = table.Column<decimal>(type: "numeric(12,2)", nullable: true),
                    period = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    start_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    end_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    is_achieved = table.Column<bool>(type: "boolean", nullable: false),
                    achieved_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    progress_amount = table.Column<decimal>(type: "numeric(12,2)", nullable: false),
                    creation_source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_goals", x => x.goal_id);
                    table.ForeignKey(
                        name: "FK_goals_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "income_profiles",
                columns: table => new
                {
                    income_profile_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    default_amount = table.Column<decimal>(type: "numeric(12,2)", nullable: true),
                    frequency = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    payday_day = table.Column<int>(type: "integer", nullable: true),
                    source_name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_income_profiles", x => x.income_profile_id);
                    table.ForeignKey(
                        name: "FK_income_profiles_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "insights",
                columns: table => new
                {
                    insight_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    type = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    title = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    summary_text = table.Column<string>(type: "text", nullable: true),
                    ai_reasoning = table.Column<string>(type: "text", nullable: true),
                    related_patterns = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    action_plan = table.Column<JsonDocument>(type: "jsonb", nullable: true),
                    period_start = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    period_end = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_insights", x => x.insight_id);
                    table.ForeignKey(
                        name: "FK_insights_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "transactions",
                columns: table => new
                {
                    transaction_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    category_id = table.Column<Guid>(type: "uuid", nullable: true),
                    amount = table.Column<decimal>(type: "numeric(12,2)", nullable: false),
                    currency = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    merchant = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    transaction_time = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    payment_method = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    user_mood_tag = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    source_type = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    location = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    notes = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_transactions", x => x.transaction_id);
                    table.ForeignKey(
                        name: "FK_transactions_categories_category_id",
                        column: x => x.category_id,
                        principalTable: "categories",
                        principalColumn: "category_id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_transactions_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "categories",
                columns: new[] { "category_id", "color", "created_at", "icon_name", "name", "parent_id", "type" },
                values: new object[,]
                {
                    { new Guid("11111111-0000-0000-0000-000000000001"), "#F97316", new DateTime(2023, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "utensils", "Food", null, "expense" },
                    { new Guid("11111111-0000-0000-0000-000000000002"), "#3B82F6", new DateTime(2023, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "car", "Transport", null, "expense" },
                    { new Guid("11111111-0000-0000-0000-000000000003"), "#A855F7", new DateTime(2023, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "shopping-bag", "Shopping", null, "expense" },
                    { new Guid("11111111-0000-0000-0000-000000000004"), "#10B981", new DateTime(2023, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "banknote", "Salary", null, "income" },
                    { new Guid("11111111-0000-0000-0000-000000000005"), "#EC4899", new DateTime(2023, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "gamepad-2", "Entertainment", null, "expense" },
                    { new Guid("11111111-0000-0000-0000-000000000006"), "#22C55E", new DateTime(2023, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "heart-pulse", "Health", null, "expense" },
                    { new Guid("11111111-0000-0000-0000-000000000007"), "#FB923C", new DateTime(2023, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "truck", "Food Delivery", new Guid("11111111-0000-0000-0000-000000000001"), "expense" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_ai_context_snapshots_user_id_period_start",
                table: "ai_context_snapshots",
                columns: new[] { "user_id", "period_start" });

            migrationBuilder.CreateIndex(
                name: "IX_behavior_patterns_user_id_type",
                table: "behavior_patterns",
                columns: new[] { "user_id", "type" });

            migrationBuilder.CreateIndex(
                name: "IX_categories_parent_id",
                table: "categories",
                column: "parent_id");

            migrationBuilder.CreateIndex(
                name: "IX_chat_messages_user_id_session_id",
                table: "chat_messages",
                columns: new[] { "user_id", "session_id" });

            migrationBuilder.CreateIndex(
                name: "IX_financial_snapshots_user_id_period_start_period_end",
                table: "financial_snapshots",
                columns: new[] { "user_id", "period_start", "period_end" });

            migrationBuilder.CreateIndex(
                name: "IX_goals_user_id",
                table: "goals",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_income_profiles_user_id",
                table: "income_profiles",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_insights_user_id_created_at",
                table: "insights",
                columns: new[] { "user_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "IX_transactions_category_id",
                table: "transactions",
                column: "category_id");

            migrationBuilder.CreateIndex(
                name: "IX_transactions_transaction_time",
                table: "transactions",
                column: "transaction_time");

            migrationBuilder.CreateIndex(
                name: "IX_transactions_user_id",
                table: "transactions",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_transactions_user_mood_tag",
                table: "transactions",
                column: "user_mood_tag");

            migrationBuilder.CreateIndex(
                name: "IX_users_email",
                table: "users",
                column: "email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ai_context_snapshots");

            migrationBuilder.DropTable(
                name: "behavior_patterns");

            migrationBuilder.DropTable(
                name: "chat_messages");

            migrationBuilder.DropTable(
                name: "financial_snapshots");

            migrationBuilder.DropTable(
                name: "goals");

            migrationBuilder.DropTable(
                name: "income_profiles");

            migrationBuilder.DropTable(
                name: "insights");

            migrationBuilder.DropTable(
                name: "transactions");

            migrationBuilder.DropTable(
                name: "categories");

            migrationBuilder.DropTable(
                name: "users");
        }
    }
}
