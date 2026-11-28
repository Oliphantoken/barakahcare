using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InterestUpdates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "Errands",
                type: "character varying(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.CreateIndex(
                name: "IX_Interests_OwnerId",
                table: "Interests",
                column: "OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Errands_OwnerId",
                table: "Errands",
                column: "OwnerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Errands_AspNetUsers_OwnerId",
                table: "Errands",
                column: "OwnerId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Interests_AspNetUsers_OwnerId",
                table: "Interests",
                column: "OwnerId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Errands_AspNetUsers_OwnerId",
                table: "Errands");

            migrationBuilder.DropForeignKey(
                name: "FK_Interests_AspNetUsers_OwnerId",
                table: "Interests");

            migrationBuilder.DropIndex(
                name: "IX_Interests_OwnerId",
                table: "Interests");

            migrationBuilder.DropIndex(
                name: "IX_Errands_OwnerId",
                table: "Errands");

            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "Errands",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(200)",
                oldMaxLength: 200);
        }
    }
}
