package portfolio.dto;

public class AdminLinkResponseDTO {

    private Long id;
    private Long platformLogoAssetId;
    private String url;

    public AdminLinkResponseDTO() {

    }

    public AdminLinkResponseDTO(Long id, Long platformLogoAssetId, String url) {
        this.id = id;
        this.platformLogoAssetId = platformLogoAssetId;
        this.url = url;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getPlatformLogoAssetId() {
        return platformLogoAssetId;
    }

    public void setPlatformLogoAssetId(Long platformLogoAssetId) {
        this.platformLogoAssetId = platformLogoAssetId;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    @Override
    public String toString() {
        return "AdminLinksResponseDTO [id=" + id +
                ", platformLogoAssetId=" + platformLogoAssetId +
                ", url=" + url + "]";
    }
}
