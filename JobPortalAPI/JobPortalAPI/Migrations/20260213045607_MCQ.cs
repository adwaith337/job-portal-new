using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JobPortalAPI.Migrations
{
    /// <inheritdoc />
    public partial class MCQ : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CorrectAnswer",
                table: "MockInterviewQuestions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Explanation",
                table: "MockInterviewQuestions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OptionA",
                table: "MockInterviewQuestions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OptionB",
                table: "MockInterviewQuestions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OptionC",
                table: "MockInterviewQuestions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OptionD",
                table: "MockInterviewQuestions",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CorrectAnswer",
                table: "MockInterviewQuestions");

            migrationBuilder.DropColumn(
                name: "Explanation",
                table: "MockInterviewQuestions");

            migrationBuilder.DropColumn(
                name: "OptionA",
                table: "MockInterviewQuestions");

            migrationBuilder.DropColumn(
                name: "OptionB",
                table: "MockInterviewQuestions");

            migrationBuilder.DropColumn(
                name: "OptionC",
                table: "MockInterviewQuestions");

            migrationBuilder.DropColumn(
                name: "OptionD",
                table: "MockInterviewQuestions");
        }
    }
}
